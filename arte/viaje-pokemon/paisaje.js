(function (root) {
  "use strict";

  var original = root.Viajes, cpm = original.CPM, tramo = 1300, transición = 155;
  // Cielo, horizonte, sierra lejana, sierra cercana, hierba, camino, copa, muros y cubierta.
  var regiones = [
    { nombre: "Kanto", clima: "brisa", árbol: "redondo", edificio: "torre", altura: 27, color: ["#5a9bc0", "#d3e5d8", "#9ab1bc", "#658c81", "#71974f", "#c9aa79", "#537e4e", "#d1bca3", "#625476"] },
    { nombre: "Johto", clima: "hojas", árbol: "otoño", edificio: "aleros", altura: 34, color: ["#7a95c0", "#edd4ad", "#a49bac", "#827e84", "#9b9a5a", "#c7a17b", "#a8754e", "#d5ac76", "#75444a"] },
    { nombre: "Hoenn", clima: "lluvia", árbol: "selva", edificio: "palafito", altura: 21, agua: true, color: ["#449ab3", "#9ed8d4", "#80b4b6", "#438b84", "#59936e", "#cfbc8d", "#367b64", "#bba37a", "#4f7465"] },
    { nombre: "Sinnoh", clima: "nieve", árbol: "pino", edificio: "alpino", altura: 58, nieve: true, color: ["#668bb5", "#d2e5e7", "#a1b6ca", "#778fa8", "#9eb9a9", "#c5c4b3", "#4c7773", "#cbd3d2", "#536987"] },
    { nombre: "Teselia", en: "Unova", clima: "viento", árbol: "urbano", edificio: "puerto", altura: 24, agua: true, color: ["#647d9f", "#dbd0b7", "#adb0ba", "#798d99", "#849277", "#ada898", "#5e7966", "#b3a79d", "#657583"] },
    { nombre: "Kalos", clima: "pétalos", árbol: "jardín", edificio: "bulevar", altura: 26, color: ["#749ac9", "#e9dfc4", "#b7b4cc", "#88a1a0", "#8aab71", "#d8c3a9", "#608e68", "#dfcdb0", "#64738a"] },
    { nombre: "Alola", clima: "brisa", árbol: "palma", edificio: "playa", altura: 38, agua: true, color: ["#3e9cb8", "#bbebe0", "#75b9bc", "#548e91", "#84a66d", "#e1c995", "#518656", "#d9bc83", "#4b8189"] },
    { nombre: "Galar", clima: "niebla", árbol: "robusto", edificio: "ladrillo", altura: 34, color: ["#77899e", "#d4ded5", "#a1aaad", "#758c82", "#758d63", "#b4ad9e", "#536f5c", "#b97b65", "#564f63"] },
    { nombre: "Paldea", clima: "polvo", árbol: "olivo", edificio: "arcos", altura: 38, color: ["#578ebd", "#f2d7a8", "#c4a992", "#aa9073", "#a8a45f", "#d5ac77", "#788652", "#e4c99d", "#b56f50"] },
    { nombre: "Hisui", clima: "nieve", árbol: "abeto", edificio: "aldea", altura: 64, nieve: true, color: ["#6689a5", "#d0dcce", "#9eabb8", "#798d9d", "#849c77", "#b2a083", "#456f5e", "#b4a68c", "#465e5c"] }
  ];
  var hábitat = {
    pradera: ["lechonk", "farigiraf", "pawmot", "ironHands", "arcanine", "naclstack", "quaxwell"],
    hierba: ["shroodle", "ogerponPlanta", "lechonk", "woChien", "rabsca"],
    agua: ["palafin", "quaquaval", "quaxwell", "walkingWake", "ogerponAgua"],
    roca: ["naclstack", "terapagos", "ironHands", "ogerponRoca", "ogerponFuego", "arcanine"],
    aire: ["enamorus", "palkia", "rabsca"],
    noche: ["houndstone", "woChien", "rabsca", "shroodle"],
    compañía: ["lechonk", "pawmot", "quaxwell", "arcanine", "ogerponPlanta", "farigiraf"]
  };
  var candidatos = {
    pradera: ["scorbunny", "yamper", "wooloo"],
    hierba: ["grookey", "skwovet"],
    agua: ["chewtle", "sobble"],
    roca: ["rolycoly"]
  };
  // Pokémon de cada región, de las hojas de overworlds del dueño (sprites/region_*.png). Las demás regiones usan los de arriba.
  var hábitatRegión = {};
  [
    ["Kanto", { pradera: "pikachu eevee rattata growlithe ponyta tauros meowth nidoran doduo kangaskhan cubone arcanine", hierba: "oddish bellsprout caterpie weedle paras exeggcute tangela venonat scyther bulbasaur", agua: "psyduck poliwag slowpoke magikarp goldeen horsea seel staryu lapras vaporeon krabby tentacool squirtle", roca: "geodude onix sandshrew diglett machop rhyhorn graveler snorlax cubone", aire: "pidgeot pidgeotto butterfree fearow zapdos articuno moltres dragonite aerodactyl mew", noche: "gastly haunter gengar zubat drowzee koffing clefairy jigglypuff", "compañía": "pikachu eevee bulbasaur charmander squirtle growlithe jigglypuff clefairy meowth" }],
    ["Johto", { pradera: "cyndaquil chikorita sentret furret mareep aipom snubbull teddiursa phanpy stantler miltank girafarig entei raikou ampharos", hierba: "hoppip sunkern spinarak ledyba pineco bellossom heracross natu dunsparce", agua: "totodile marill azumarill wooper quagsire politoed chinchou qwilfish corsola remoraid suicune", roca: "sudowoodo larvitar tyranitar donphan shuckle slugma gligar swinub ursaring typhlosion", aire: "noctowl togetic skarmory crobat jumpluff ledian xatu yanma mantine", noche: "hoothoot umbreon murkrow misdreavus houndour sneasel spinarak gligar", "compañía": "cyndaquil chikorita totodile togepi marill pichu teddiursa espeon umbreon phanpy" }],
    ["Hoenn", { pradera: "torchic treecko poochyena zigzagoon linoone skitty electrike manectric plusle minun spinda zangoose numel absol slakoth ralts", hierba: "wurmple seedot shroomish breloom roselia cacnea kecleon seviper nincada volbeat", agua: "mudkip marshtomp lotad lombre ludicolo surskit azurill wailmer barboach corphish feebas milotic spheal luvdisc carvanha", roca: "aron lairon aggron nosepass torkoal trapinch makuhita bagon regirock solrock camerupt", aire: "swellow taillow wingull pelipper swablu altaria beautifly flygon tropius latias latios salamence masquerain", noche: "duskull shuppet banette sableye illumise mightyena lunatone absol", "compañía": "treecko torchic mudkip zigzagoon skitty ralts plusle minun azurill swablu" }],
    ["Sinnoh", { pradera: "turtwig chimchar bidoof shinx luxray pachirisu buneary glameow happiny riolu lucario leafeon glaceon mamoswine hippopotas ambipom", hierba: "kricketot budew roserade burmy cherubi combee carnivine skorupi croagunk snover tangrowth", agua: "piplup prinplup empoleon buizel floatzel shellos gastrodon finneon lumineon mantyke bibarel", roca: "cranidos rampardos shieldon bastiodon bonsly gible garchomp hippowdon rhyperior probopass bronzor torterra abomasnow", aire: "staraptor staravia starly drifblim togekiss honchkrow mothim chatot yanmega vespiquen gliscor", noche: "drifloon mismagius honchkrow spiritomb weavile froslass dusknoir chingling bronzong", "compañía": "turtwig chimchar piplup shinx pachirisu buneary riolu happiny glameow" }],
    ["Kalos", { pradera: "fennekin chespin bunnelby diggersby litleo pyroar skiddo gogoat furfrou espurr meowstic helioptile sylveon dedenne pancham xerneas", hierba: "scatterbug spewpa flabebe flabebeAzul floette phantump pumpkaboo swirlix spritzee quilladin", agua: "froakie frogadier greninja binacle barbaracle skrelp clauncher clawitzer inkay goomy", roca: "tyrunt tyrantrum amaura aurorus carbink bergmite avalugg honedge chesnaught diancie pangoro", aire: "fletchling fletchinder talonflame vivillon vivillonAzul vivillonAmarillo vivillonRojo vivillonNaranja noivern hawlucha yveltal noibat", noche: "noibat phantump trevenant pumpkaboo gourgeist honedge doublade aegislash malamar inkay klefki", "compañía": "fennekin chespin froakie dedenne espurr sylveon litleo bunnelby swirlix pancham" }]
  ].forEach(function (par) {
    var pref = par[0].toLowerCase() + "_", h = {};
    Object.keys(par[1]).forEach(function (k) { h[k] = par[1][k].split(" ").map(function (n) { return pref + n; }); });
    hábitatRegión[par[0]] = h;
  });
  function hab(r) { var h = hábitatRegión[r.nombre]; return h && root.SpritesViaje.disponible(h.pradera[0]) ? h : hábitat; }
  var entrenadores = ["iono", "hex", "bianca", "viajero0", "viajero1", "viajero2", "viajero3", "viajero4"];
  var paso = [0, 2, 1, 2];

  function mod(n, d) { return ((n % d) + d) % d; }
  function limitar(n) { return Math.max(0, Math.min(1, n)); }
  function suave(t) { t = limitar(t); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function azar(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function elige(lista, n) { return lista[mod(n, lista.length)]; }
  function habitante(grupo, semilla, r) {
    var región = hábitatRegión[r.nombre];
    if (región && root.SpritesViaje.disponible(región.pradera[0])) return elige(región[grupo], semilla);
    var nuevos = candidatos[grupo], turno = grupo === "agua" ? 1 : 0;
    if (nuevos && mod(semilla, 2) === turno) {
      var id = elige(nuevos, Math.floor(semilla / 2));
      if (root.SpritesViaje.disponible(id)) return id;
    }
    return elige(hábitat[grupo], semilla);
  }
  function perfil(m) {
    if (m < transición) return { a: regiones[0], b: regiones[0], f: 0 };
    var i = Math.floor(m / tramo), f = mod(m, tramo);
    if (f < transición) return { a: elige(regiones, i - 1), b: elige(regiones, i), f: suave((f + transición) / (transición * 2)) };
    if (f > tramo - transición) return { a: elige(regiones, i), b: elige(regiones, i + 1), f: suave((f - tramo + transición) / (transición * 2)) };
    return { a: elige(regiones, i), b: elige(regiones, i), f: 0 };
  }
  function mezcla(a, b, t) {
    if (a === b || t === 0) return a;
    if (t === 1) return b;
    var ca = parseInt(a.slice(1), 16), cb = parseInt(b.slice(1), 16), c = 0;
    for (var i = 0; i < 3; i++) { var s = i * 8; c |= Math.round(lerp((ca >> s) & 255, (cb >> s) & 255, t)) << s; }
    return "#" + ("000000" + c.toString(16)).slice(-6);
  }
  function color(p, i) { return mezcla(p.a.color[i], p.b.color[i], p.f); }
  function mundo(o, x) { return o.m + (x - o.vx) / cpm; }
  function pantalla(o, m, parallax) { return (m - o.m) * cpm * parallax + o.vx; }
  function rect(c, x, y, w, h, fill) {
    c.fillStyle = fill; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
  function forma(c, fill, puntos) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(Math.round(puntos[0]), Math.round(puntos[1]));
    for (var i = 2; i < puntos.length; i += 2) c.lineTo(Math.round(puntos[i]), Math.round(puntos[i + 1]));
    c.closePath(); c.fill();
  }
  function óvalo(c, x, y, rx, ry, fill) {
    c.fillStyle = fill; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, 2 * Math.PI); c.fill();
  }
  function línea(c, x, y, a, b, color) {
    c.strokeStyle = color; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
  }
  function sombra(c, x, y, w) { óvalo(c, x, y, w, 1.4, "rgba(25,32,37,.25)"); }

  function cielo(c, o, s) {
    for (var x = 0; x < o.W; x += 8) {
      var p = perfil(mundo(o, x + 4));
      var alto = mezcla(color(p, 0), o.hora.cielo[0], o.noche ? 0.8 : o.tarde ? 0.65 : 0.10);
      var bajo = mezcla(color(p, 1), o.hora.cielo[6], o.noche ? 0.82 : o.tarde ? 0.55 : 0.08);
      for (var y = 0; y < s; y += 4) rect(c, x, y, 8, 4, mezcla(alto, bajo, y / Math.max(1, s)));
    }
    var solX = o.W * 0.75, solY = Math.max(14, s * 0.3);
    if (o.noche) for (var a = 0; a < Math.ceil(o.W / 4); a++) {
      var sx = mod(azar(a + 16) * o.W - o.m * 0.006, o.W), sy = azar(a + 375) * Math.max(10, s - 25);
      rect(c, sx, sy, a % 6 ? 0.5 : 1, a % 6 ? 0.5 : 1, a % 3 ? "#a1b6d2" : "#f1ded0");
    }
    óvalo(c, solX, solY, 8, 8, o.noche ? "#f5e8bf" : "#ffdfa0");
    if (o.noche) óvalo(c, solX + 4, solY - 2, 7.6, 7.6, mezcla(color(perfil(mundo(o, solX)), 0), o.hora.cielo[0], 0.80));
    var nubes = Math.ceil(o.W / 50) + 1;
    for (var n = 0; n < nubes; n++) {
      var nx = mod(n * 54 - o.m * 0.014 + o.t * 1.6, nubes * 54) - 24;
      var ny = 10 + azar(n + 291) * Math.max(12, s * 0.33);
      var nube = o.noche ? "#354665" : o.tarde ? "#cfa9ab" : "#edf0d9";
      forma(c, nube, [nx, ny + 4, nx + 4, ny + 1, nx + 7, ny + 1, nx + 11, ny - 3, nx + 19, ny - 3, nx + 23, ny, nx + 29, ny, nx + 34, ny + 4, nx + 33, ny + 6, nx, ny + 6]);
      rect(c, nx + 4, ny + 5, 25, 1, mezcla(nube, "#68798b", 0.23));
    }
  }

  function sierras(c, o, s) {
    var noche = o.tono;
    for (var capa = 0; capa < 3; capa++) for (var x = 0; x < o.W; x += 2) {
      var p = perfil(mundo(o, x)), u = x + o.m * (0.035 + capa * 0.025);
      var relieve = lerp(p.a.altura, p.b.altura, p.f), pico = Math.abs(Math.sin(u / (36 - capa * 6))) * 0.51 + (0.5 + 0.5 * Math.sin(u / (10 + capa * 3))) * 0.37;
      var y = s - 8 + capa * 3 - pico * relieve * (1 - capa * 0.18);
      var C = noche(capa === 2 ? mezcla(color(p, 3), color(p, 4), 0.34) : color(p, capa + 2));
      rect(c, x, y, 2, s - y + 1, C);
      var nieve = lerp(p.a.nieve ? 1 : 0, p.b.nieve ? 1 : 0, p.f);
      if (capa === 0 && nieve > 0 && pico > 0.53) rect(c, x, y, 2, 2 + (pico - 0.53) * 22, noche(mezcla(color(p, 2), "#eeefe0", nieve * 0.85)));
      if (capa === 1 && pico > 0.40) {
        var cara = Math.sin(u / 7) * 0.5 + Math.sin(u / 19) * 0.5;
        if (cara > 0.2) rect(c, x, y + 2, 2, Math.round((s - y) * cara * 0.7), mezcla(C, "#d2c5ad", 0.20));
        else if (cara < -0.3) rect(c, x, y + 4, 2, Math.round((s - y) * -cara * 0.56), mezcla(C, "#39495a", 0.23));
      }
      if (capa === 2 && mod(Math.floor(u), 7) < 2) rect(c, x, y + 2, 2, 1, noche(mezcla(C, "#cad3a6", 0.19)));
    }
  }

  function valles(c, o, s) {
    // El extremo de cada ladera baja hacia la misma abertura, a medida que avanza el fondo.
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x), p = perfil(m), u = x - o.vx + o.m * 0.095;
      var amplitud = lerp(p.a.altura, p.b.altura, p.f) * 0.40;
      var paso = Math.sin(u / 26) * 0.5 + 0.5;
      var ladera = paso * paso * amplitud * (0.72 + Math.sin(u / 11) * 0.24);
      var y = Math.round(s - 5 - ladera), agua = lerp(p.a.agua ? 1 : 0, p.b.agua ? 1 : 0, p.f);
      var base = o.tono(mezcla(color(p, 3), color(p, 4), 0.52));
      var cresta = mezcla(base, o.tono(color(p, 1)), 0.20);
      rect(c, x, y, 2, s - y, base);
      rect(c, x, y + 1, 2, 1, cresta);
      if (ladera > 3) rect(c, x, y + 3 + Math.round(ladera * 0.43), 2, 1, mezcla(base, "#38504a", 0.22));
      if (paso < 0.40 && agua < 0.95) {
        var arroyo = o.tono(mezcla(color(p, 3), "#8ac0bf", 0.57));
        c.globalAlpha = (1 - agua) * suave((0.40 - paso) / 0.24);
        rect(c, x, s - 4 - Math.round(ladera * 0.27), 2, 1.5 + (1 - paso) * 1.2, arroyo);
        c.globalAlpha = 1;
      }
    }
  }

  function tierra(c, o, s) {
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x + 1), p = perfil(m), u = m * cpm;
      var ond = Math.round(Math.sin(u / 9) * 1.35), hierba = o.tono(color(p, 4)), camino = o.tono(color(p, 5));
      rect(c, x, s, 2, o.H - s, hierba);
      rect(c, x, s + 5 + ond, 2, 13, camino);
      rect(c, x, s + 5 + ond, 2, 1, mezcla(camino, hierba, 0.48));
      rect(c, x, s + 17 + ond, 2, 1, mezcla(camino, hierba, 0.44));
      rect(c, x, s + 25 + Math.round(Math.sin(u / 19) * 2), 2, o.H - s, mezcla(hierba, "#283c42", 0.28));
      var r = azar(Math.floor(u / 2));
      if (r > 0.56) rect(c, x, s + 20 + (Math.floor(r * 13) % 4), 1, 1, mezcla(hierba, "#d8cf91", 0.35));
      if (r < 0.21) rect(c, x, s + 9 + (Math.floor(r * 43) % 6), 1.2, 0.6, mezcla(camino, "#676357", 0.26));
    }
  }

  function costa(c, o, s) {
    // El agua se retira hacia el horizonte al entrar tierra adentro.
    var agua = o.tono("#609fa8"), espuma = o.tono("#bfded5"), orilla = o.tono("#d5c49b");
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x), p = perfil(m);
      var cantidad = lerp(p.a.agua ? 1 : 0, p.b.agua ? 1 : 0, p.f);
      if (cantidad < 0.02) continue;
      var u = m * cpm, profundidad = (10 + 4 * Math.sin(u / 26)) * cantidad;
      c.globalAlpha = cantidad;
      rect(c, x, s - profundidad - 4, 2, profundidad + 4, agua);
      rect(c, x, s - 2 - Math.sin(u / 11), 2, 3, orilla);
      if (mod(u + o.t * 4, 18) < 7) rect(c, x, s - 5 - Math.sin(u / 11), 2, 0.7, espuma);
    }
    c.globalAlpha = 1;
  }

  function árbol(c, o, r, x, y, z) {
    var hoja = o.tono(r.color[6]), luz = mezcla(hoja, "#d6db9d", 0.28), sombra = mezcla(hoja, "#25383c", 0.35);
    var tronco = o.tono("#806c55"), tipo = r.árbol;
    if (tipo === "palma") {
      forma(c, tronco, [x - 2, y, x + 2, y, x + 9, y - z - 2, x + 6, y - z - 3]);
      forma(c, hoja, [x + 7, y - z, x - 8, y - z - 8, x - 15, y - z - 5, x - 3, y - z - 4, x - 10, y - z + 3, x + 8, y - z, x + 23, y - z + 4, x + 15, y - z - 7]);
      línea(c, x + 7, y - z, x - 10, y - z - 6, luz);
      línea(c, x + 9, y - z, x + 20, y - z + 2, luz);
      for (var marca = 3; marca < z - 2; marca += 4) rect(c, x - 1 + marca * 7 / z, y - marca, 2, 1, mezcla(tronco, "#4b4650", 0.32));
      return;
    }
    rect(c, x - 2, y - z * 0.55, 4, z * 0.55, tronco);
    rect(c, x + 1, y - z * 0.51, 1, z * 0.51, mezcla(tronco, "#363843", 0.35));
    if (tipo === "pino" || tipo === "abeto") {
      for (var j = 2; j >= 0; j--) {
        var cy = y - z + j * z * 0.22, w = 4 + j * 2.2;
        forma(c, j % 2 ? luz : hoja, [x, cy, x + w, cy + z * 0.46, x - w, cy + z * 0.46]);
        forma(c, sombra, [x, cy + 2, x + w, cy + z * 0.46, x + 1, cy + z * 0.37]);
        if (r.nieve) forma(c, o.tono("#d5ded4"), [x, cy, x + w * 0.6, cy + z * 0.29, x - w * 0.47, cy + z * 0.22]);
      }
      return;
    }
    var ancho = tipo === "olivo" || tipo === "selva" ? z * 0.65 : tipo === "urbano" || tipo === "jardín" ? z * 0.32 : z * 0.49;
    óvalo(c, x, y - z * 0.57, ancho, z * 0.35, sombra);
    óvalo(c, x - ancho * 0.31, y - z * 0.73, ancho * 0.68, z * 0.29, hoja);
    óvalo(c, x + ancho * 0.29, y - z * 0.79, ancho * 0.55, z * 0.23, luz);
    for (var rama = 0; rama < 7; rama++) {
      var semilla = z * 11 + rama, px = x + (azar(semilla) - 0.5) * ancho * 1.45;
      var py = y - z * (0.46 + azar(semilla + 6) * 0.44);
      rect(c, px, py, 1.6, 0.5, rama % 3 ? mezcla(hoja, luz, 0.56) : sombra);
    }
    if (tipo === "otoño") for (var brote = -1; brote <= 1; brote++) rect(c, x + brote * ancho * 0.47, y - z * (0.57 + brote * 0.17), 1.5, 1, o.tono("#e0a754"));
  }

  function poste(c, x, y, h, o, lámpara) {
    rect(c, x, y - h, 1, h, o.tono("#655d52"));
    if (!lámpara) { rect(c, x - 3, y - h + 2, 7, 1, o.tono("#655d52")); return; }
    var halo = o.noche ? "rgba(255,207,132,.16)" : "rgba(255,220,165,.18)";
    if (o.noche) óvalo(c, x + 1, y - h, 4, 4, halo);
    rect(c, x - 1, y - h - 2, 3, 4, o.noche ? "#f4cb83" : "#d5bda0");
    rect(c, x - 1.5, y - h - 3, 4, 1, o.tono("#5c5654"));
  }

  function detalle(c, o, r, x, y) {
    var muro = o.tono(r.color[7]), techo = o.tono(r.color[8]), piedra = mezcla(muro, techo, 0.43);
    var sombra = mezcla(piedra, "#384651", 0.30), verde = o.tono(r.color[6]);
    var i;
    switch (r.nombre) {
    case "Kanto":
      for (i = -1; i <= 1; i++) poste(c, x + i * 18, y, 13, o, false);
      línea(c, x - 18, y - 10, x - 9, y - 8, sombra); línea(c, x - 9, y - 8, x, y - 10, sombra);
      línea(c, x, y - 10, x + 9, y - 8, sombra); línea(c, x + 9, y - 8, x + 18, y - 10, sombra);
      break;
    case "Johto":
    case "Hisui":
      rect(c, x - 11, y - 11, 2, 11, techo); rect(c, x + 9, y - 11, 2, 11, techo);
      rect(c, x - 13, y - 10, 26, 2, muro);
      forma(c, techo, [x - 16, y - 13, x - 9, y - 15, x + 9, y - 15, x + 16, y - 13, x + 12, y - 12, x - 12, y - 12]);
      if (r.nombre === "Hisui") { rect(c, x - 2, y - 11, 4, 5, o.tono("#b56c59")); rect(c, x - 1, y - 9, 2, 1, muro); }
      else { poste(c, x - 17, y, 6, o, true); poste(c, x + 17, y, 6, o, true); }
      break;
    case "Hoenn":
      rect(c, x - 23, y - 5, 46, 2, piedra);
      for (i = -20; i <= 20; i += 8) { rect(c, x + i, y - 8, 1.6, 8, sombra); rect(c, x + i - 1, y - 8, 3, 1, muro); }
      rect(c, x - 21, y - 7, 42, 1, techo);
      break;
    case "Sinnoh":
    case "Galar":
      for (i = -20; i <= 20; i += 5) {
        var alto = r.nieve ? 3 + Math.round(4 * azar(i)) : 3 + Math.round(2 * azar(i));
        forma(c, piedra, [x + i, y, x + i - 1, y - alto + 1, x + i + 1, y - alto, x + i + 5, y - alto, x + i + 5, y]);
        rect(c, x + i + 1, y - alto + 1, 3, 1, r.nieve ? o.tono("#dce6db") : muro);
        rect(c, x + i + 1, y - 1, 3, 0.5, sombra);
      }
      if (!r.nieve) poste(c, x + 12, y, 12, o, true);
      break;
    case "Teselia":
      rect(c, x - 27, y - 5, 54, 2, techo);
      for (i = -21; i <= 21; i += 42) {
        rect(c, x + i - 1, y - 16, 2, 16, sombra);
        rect(c, x + i - 2, y - 17, 4, 1, muro);
        línea(c, x + i, y - 16, x, y - 6, piedra);
      }
      for (i = -15; i <= 15; i += 5) rect(c, x + i, y - 6 - Math.abs(i) / 2.5, 0.7, 1 + Math.abs(i) / 2.5, piedra);
      break;
    case "Kalos":
      for (i = -15; i <= 15; i += 10) {
        rect(c, x + i - 4, y - 3, 8, 3, piedra); óvalo(c, x + i, y - 4, 3.5, 2, verde);
        rect(c, x + i - 1, y - 5, 2, 1, o.tono("#cd949b"));
      }
      poste(c, x - 22, y, 12, o, true); poste(c, x + 22, y, 12, o, true);
      break;
    case "Alola":
      for (i = -2; i <= 2; i++) {
        rect(c, x + i * 7, y - 2, 6, 2, piedra);
        if (i % 2 === 0) rect(c, x + i * 7 + 2, y - 7, 1, 6, sombra);
      }
      forma(c, muro, [x - 11, y - 7, x - 6, y - 12, x + 7, y - 12, x + 11, y - 7]);
      rect(c, x - 10, y - 9, 20, 1, techo);
      break;
    case "Paldea":
      forma(c, muro, [x - 6, y, x - 4, y - 16, x + 4, y - 16, x + 6, y]);
      forma(c, techo, [x - 5, y - 16, x, y - 22, x + 5, y - 16]);
      rect(c, x - 1, y - 4, 2, 4, sombra);
      for (i = 0; i < 4; i++) {
        var a = o.t * 0.85 + i * Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a);
        línea(c, x, y - 15, x + cx * 11, y - 15 + cy * 11, sombra);
        línea(c, x + cx * 4, y - 15 + cy * 4, x + cx * 11 - cy * 2, y - 15 + cy * 11 + cx * 2, muro);
      }
      rect(c, x - 1, y - 16, 2, 2, sombra);
      break;
    }
  }

  function ventana(c, x, y, w, h, o) {
    rect(c, x - 1, y - 1, w + 2, h + 2, "#4e5057");
    rect(c, x, y, w, h, o.noche ? "#f3c376" : "#8cb9c3");
    rect(c, x + Math.floor(w / 2), y, 1, h, "#69646a");
    rect(c, x - 1, y + h, w + 2, 1, "#c5ae9b");
  }
  function edificio(c, o, región, x, piso, principal) {
    var muro = o.tono(región.color[7]), techo = o.tono(región.color[8]), oscuro = mezcla(muro, "#293747", 0.33);
    var estilo = región.edificio, w = principal ? 47 : 26, h = principal ? 27 : 16, l = x - w / 2, y = piso - h;
    if (estilo === "aleros" || estilo === "torre") {
      var pisos = principal ? 4 : 2;
      for (var p = 0; p < pisos; p++) {
        var ww = w - p * 6, yy = piso - (p + 1) * 10;
        rect(c, x - ww / 2, yy, ww, 10, muro);
        rect(c, x - ww / 2 + 2, yy + 8, ww - 4, 1, oscuro);
        rect(c, x - ww / 2 + 2, yy + 2, 2, 6, oscuro);
        rect(c, x + ww / 2 - 4, yy + 2, 2, 6, oscuro);
        forma(c, techo, [x - ww / 2 - 4, yy, x - ww / 2 + 3, yy - 4, x + ww / 2 - 3, yy - 4, x + ww / 2 + 4, yy]);
        rect(c, x - ww / 2 + 1, yy - 2, ww - 2, 1, mezcla(techo, "#d6bf9d", 0.33));
        ventana(c, x - 3, yy + 3, 6, 4, o);
      }
      if (principal) rect(c, x, piso - pisos * 10 - 8, 1, 6, o.tono("#e2a96a"));
      return;
    }
    if (estilo === "puerto" || estilo === "ladrillo" || estilo === "bulevar") {
      var torres = principal ? 3 : 1;
      for (var j = 0; j < torres; j++) {
        var wx = l + j * 15, alto = h + (j === 1 ? 13 : 0);
        rect(c, wx, piso - alto, principal ? 16 : w, alto, j % 2 ? oscuro : muro);
        rect(c, wx - 1, piso - alto - 2, principal ? 18 : w + 2, 3, techo);
        for (var v = 6; v < alto - 3; v += 8) ventana(c, wx + 4, piso - v - 4, 5, 4, o);
        if (estilo === "ladrillo") {
          for (var ladrillo = 3; ladrillo < alto; ladrillo += 4) rect(c, wx + 1, piso - ladrillo, 2, 1, oscuro);
          if (principal) { rect(c, wx + 10, piso - alto - 9, 3, 9, techo); rect(c, wx + 9, piso - alto - 9, 5, 1, oscuro); }
        }
        if (estilo === "bulevar") forma(c, techo, [wx - 1, piso - alto, wx + 4, piso - alto - 6, wx + 12, piso - alto - 6, wx + 17, piso - alto]);
      }
      return;
    }
    if (estilo === "palafito" || estilo === "playa") {
      for (var pie = 2; pie < w; pie += 9) rect(c, l + pie, piso - 9, 2, 10, oscuro);
      y -= 5; piso -= 5;
    }
    rect(c, l, y, w, h, muro);
    rect(c, l + w - 3, y, 3, h, oscuro);
    var altoTecho = estilo === "alpino" ? 15 : estilo === "arcos" ? 6 : 10;
    forma(c, techo, [l - 4, y + 1, l + 5, y - altoTecho, l + w - 5, y - altoTecho, l + w + 4, y + 1]);
    for (var fila = 2; fila < altoTecho; fila += 3) {
      var borde = fila * 9 / altoTecho;
      rect(c, l - 3 + borde, y - fila, w + 6 - 2 * borde, 1, mezcla(techo, "#e5ba9c", 0.27));
    }
    if (estilo === "alpino") forma(c, o.tono("#e3e7dd"), [l - 2, y - 1, l + 5, y - altoTecho, l + w - 5, y - altoTecho, l + w + 1, y - 3, x + 3, y - 6, x - 7, y - 4]);
    if (estilo === "arcos" && principal) {
      rect(c, x - 5, y - 22, 10, 22, muro);
      rect(c, x + 3, y - 22, 2, 22, oscuro);
      ventana(c, x - 2, y - 15, 4, 5, o);
      forma(c, techo, [x - 8, y - 22, x - 6, y - 26, x - 2, y - 30, x + 2, y - 30, x + 6, y - 26, x + 8, y - 22]);
      rect(c, x - 8, y - 22, 16, 2, oscuro);
    }
    for (var a = 6; a + 5 < w; a += 9) {
      if (estilo === "arcos" && principal) {
        óvalo(c, l + a + 2, y + 9, 2.5, 2.5, oscuro);
        rect(c, l + a - 0.5, y + 9, 5, 6, oscuro);
        rect(c, l + a - 1, y + 16, 6, 1, mezcla(muro, "#f6e6bb", 0.5));
      }
      else ventana(c, l + a, y + 7, 4, 5, o);
    }
    if (estilo === "aldea" || estilo === "palafito") {
      rect(c, l + 2, y + 2, w - 4, 1, oscuro);
      for (var tabla = 5; tabla < w - 4; tabla += 7) rect(c, l + tabla, y + 3, 1, h - 3, oscuro);
    }
    rect(c, x - 2, piso - 7, 5, 7, oscuro);
    rect(c, l - 2, piso - 1, w + 4, 1, techo);
  }

  function flora(c, o, r, x, y, tiempo, cantidad) {
    var base = o.tono(r.color[6]), punta = mezcla(base, "#c3c98a", 0.34);
    for (var j = 0; j < cantidad; j++) {
      var px = x + j * 2.3, h = 2.5 + azar(j + 13) * 4.5, aire = Math.sin(tiempo + j * 0.9) * 1.3;
      forma(c, j % 3 === 0 ? punta : base, [px - 1.4, y, px + aire - 0.7, y - h, px + aire + 0.6, y - h + 1, px + 1.4, y]);
    }
  }

  function estanque(c, o, x, y, ancho) {
    óvalo(c, x, y + 0.5, ancho + 1, 5, o.tono("#627b65"));
    óvalo(c, x, y, ancho, 4.2, o.tono("#568f9e"));
    var r = mod(o.t * 0.65, 1);
    rect(c, x - 7 + r * 4, y + 1, 8, 0.7, o.tono("#9fd9d5"));
    rect(c, x + 3 - r * 3, y - 1.5, 4, 0.6, o.tono("#b4dfd2"));
  }

  function criaturas(c, o, s) {
    var a = Math.floor(mundo(o, -42) / 108), b = Math.ceil(mundo(o, o.W + 45) / 108);
    for (var i = a; i <= b; i++) {
      var m = i * 108 + 45, x = pantalla(o, m, 1), r = elige(regiones, Math.max(0, Math.floor(m / tramo)));
      if (x < -40 || x > o.W + 40) continue;
      var tipo = mod(i, 6), t = mod(o.t + azar(i) * 8, 8), semilla = Math.floor(i / 6) + tipo * 3;
      if (tipo === 0) {
        var anda = t < 2.5 || t >= 6, dir = t < 4.8 ? "derecha" : "izquierda";
        var tx = x - 9 + Math.min(t, 2.5, (8 - t) * 1.25) * 3;
        var cerca = suave(t / 2.3) * suave((8 - t) / 2.6), px = x - 3 + 22 * cerca;
        sombra(c, tx, s + 14, 4);
        root.SpritesViaje.pintar(c, elige(entrenadores, semilla), tx, s + 14, t >= 4.8 && t < 5.4 ? "frente" : dir, t, anda);
        flora(c, o, r, x + 13, s + 15, o.t * 2, 8);
        if (t < 3.35 || t > 5.4) {
          var seMete = px > x + 12, suelo = s + 15 + (seMete ? 2 * Math.sin(t * 5) : 0);
          if (!seMete) sombra(c, px, suelo, 4);
          var cara = t > 2 && t < 2.8 ? "espalda" : t > 5.4 && t < 6.15 ? "frente" : t < 4 ? "derecha" : "izquierda";
          root.SpritesViaje.pintar(c, elige(hab(r).compañía, semilla), px, suelo, cara, t, true);
        }
        flora(c, o, r, x + 11, s + 21, o.t * (t > 2.1 && t < 3.8 ? 9 : 2), 10);
      } else if (tipo === 2 || (tipo === 4 && r.agua)) {
        var agua = s + 13, vuelta = Math.sin(t * Math.PI / 4), bx = x + vuelta * 11;
        estanque(c, o, x, agua, tipo === 4 ? 22 : 17);
        c.save(); c.beginPath(); c.rect(x - 27, agua - 34, 54, 35.5); c.clip();
        var salto = Math.max(0, Math.sin((t - 1.2) * 3)) * (t > 1.2 && t < 2.25 ? 7 : 0);
        root.SpritesViaje.pintar(c, habitante("agua", semilla, r), bx, agua + 3 - salto, t < 2 || t > 6 ? "derecha" : "izquierda", t, true);
        c.restore();
        var onda = t - 2.18;
        if (onda > 0 && onda < 0.9) {
          c.globalAlpha = 1 - onda;
          rect(c, bx - 2 - onda * 9, agua + 1, 4 + onda * 18, 0.7, o.tono("#cdf0e4"));
          for (var d = -1; d <= 1; d++) rect(c, bx + d * (2 + onda * 9), agua - Math.sin(onda * Math.PI) * 5, 0.7, 0.7, o.tono("#dfede2"));
          c.globalAlpha = 1;
        }
      } else {
        var grupo = o.noche && tipo === 5 ? "noche" : tipo === 1 ? "hierba" : tipo === 4 ? "roca" : "pradera";
        var dx = Math.sin(t * Math.PI / 4) * 8, dir2 = t < 2 || t > 6 ? "derecha" : "izquierda";
        var y = s + (tipo === 1 ? 7 : 19), avance = tipo !== 4 || t < 3;
        if (tipo !== 1) sombra(c, x + dx, y, 4);
        root.SpritesViaje.pintar(c, habitante(grupo, semilla, r), x + dx, y - (avance ? paso[Math.floor(t * 5) % 4] * 0.5 : 0), dir2, t, avance);
        if (tipo === 1) flora(c, o, r, x - 10, y + 1, t * 3, 9);
      }
    }
    var aire = Math.floor(o.m / 520);
    for (var n = aire - 2; n <= aire + 3; n++) {
      var xx = pantalla(o, n * 520 + 170, 0.56) + Math.sin(o.t * 0.6 + n) * 29;
      if (xx > -26 && xx < o.W + 25) root.SpritesViaje.pintar(c, elige(hab(elige(regiones, Math.max(0, Math.floor((n * 520 + 170) / tramo)))).aire, n), xx,
        Math.max(29, s * (0.43 + azar(n) * 0.17)) + Math.sin(o.t * 2 + n) * 3,
        Math.cos(o.t * 0.6 + n) > 0 ? "derecha" : "izquierda", o.t + azar(n), true, 0.73);
    }
  }

  function atmósfera(c, o, s) {
    var n = Math.ceil(o.W / 5);
    for (var i = 0; i < n; i++) {
      var x = mod(azar(i + 53) * o.W + o.t * (3 + i % 4), o.W), p = perfil(mundo(o, x));
      var r = azar(i + 129) < p.f ? p.b : p.a, y = mod(azar(i + 47) * Math.max(25, s) + o.t * (r.clima === "lluvia" ? 45 : 5), Math.max(25, s));
      if (r.clima === "lluvia") línea(c, x, y, x - 2, y + 5, "rgba(207,236,240,.40)");
      else if (r.clima === "nieve") rect(c, x + Math.sin(o.t + i) * 3, y, 0.9, 0.9, "rgba(247,246,221,.72)");
      else if (r.clima === "niebla") {
        if (i % 5 === 0) rect(c, x - 18, s - 12 - Math.floor(i % 7), 45, 1.4, "rgba(212,231,226,.13)");
      } else if (r.clima === "hojas" || r.clima === "pétalos" || r.clima === "polvo") {
        if (i % 3 === 0) rect(c, x, s * 0.55 + y * 0.48, 1.2, 0.7, r.clima === "pétalos" ? "#e9adaf" : r.clima === "hojas" ? "#ce995e" : "#d4b781");
      } else if (o.noche && i % 4 === 0) {
        c.globalAlpha = 0.35 + Math.sin(o.t * 2 + i) * 0.3;
        rect(c, x, s - 2 - azar(i + 13) * 12, 1, 1, "#f0e095"); c.globalAlpha = 1;
      }
    }
  }

  function dibujar(canvas, o) {
    // Misma escala lógica del viaje que ya usa el juego. El canvas conserva el pixelado al ampliar.
    if (canvas.width !== o.W * 2 || canvas.height !== o.H * 2) { canvas.width = o.W * 2; canvas.height = o.H * 2; }
    var c = canvas.getContext("2d"), s = Math.max(24, Math.min(o.H - 25, o.S));
    c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false;
    cielo(c, o, s); sierras(c, o, s); valles(c, o, s); costa(c, o, s);
    var desde = Math.floor(mundo(o, -80) / tramo), hasta = Math.floor(mundo(o, o.W + 80) / tramo);
    for (var i = Math.max(0, desde); i <= hasta; i++) {
      var r = elige(regiones, i), base = i * tramo;
      for (var j = 0; j < 4; j++) {
        var bx = pantalla(o, base + [260, 380, 490, 610][j], 0.79);
        if (bx > -35 && bx < o.W + 35) edificio(c, o, r, bx, s - 2, j === 2);
      }
      var hito = pantalla(o, base + 725, 0.79);
      if (hito > -30 && hito < o.W + 30) detalle(c, o, r, hito, s + 1);
    }
    var ar = Math.floor(mundo(o, -18) / 52), fin = Math.ceil(mundo(o, o.W + 18) / 52);
    for (var k = ar; k < fin; k++) {
      var m = k * 52, p = perfil(m), reg = azar(k + 42) < p.f ? p.b : p.a;
      if (azar(k + 19) > 0.30) árbol(c, o, reg, pantalla(o, m, 1), s + 2, 14 + Math.round(azar(k) * 12));
    }
    tierra(c, o, s);
    criaturas(c, o, s);
    if (o.noche) rect(c, 0, s + 4, o.W, o.H - s - 4, "rgba(19,29,62,.25)");
    if (o.veh) sombra(c, o.veh.x + o.veh.w * o.veh.u * 0.55, s + 13, o.veh.w * o.veh.u * 0.3);
    atmósfera(c, o, s);
  }

  function zonas(max) {
    var salida = [];
    for (var i = 0; i * tramo <= max + 200; i++) {
      var r = elige(regiones, i);
      salida.push([i * tramo + 40, r.nombre, r.en || r.nombre]);
    }
    return salida;
  }

  // Deja la franja de los sprites por encima de la tarjeta de la consigna.
  var tema = Object.assign({}, original.tema("pokemon"), { zonas: zonas, subir: [54, 60] });
  var spritesListos = false;
  root.SpritesViaje.listo.then(function () { spritesListos = true; }, function (error) {
    console.warn("Corgillion conserva el fondo anterior mientras no estén disponibles los sprites de Pokémon.", error);
  });
  root.Viajes = { CPM: cpm, tiene: original.tiene, tema: function (cat) { return cat === "pokemon" ? tema : original.tema(cat); },
    dibujar: function (cat, canvas, o) { return cat === "pokemon" && spritesListos ? dibujar(canvas, o) : original.dibujar(cat, canvas, o); } };
})(window);
