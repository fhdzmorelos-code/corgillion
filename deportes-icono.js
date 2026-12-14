// En Deportes, el recuadro de la consigna lleva en la esquina el ícono del deporte del que trata
// (balón, bate, raqueta...) y un tinte de su color. El deporte se adivina por palabras clave de la consigna.
// Los íconos se pintan con el motor de sprites de corgi.js (Corgi.pixel): luz, sombra y contorno automáticos.
(function (root) {
  "use strict";

  var NFL = "Cardinals|Falcons|Ravens|Bills|Panthers|Bears|Bengals|Browns|Cowboys|Broncos|Lions|Packers|Texans|Colts|Jaguars|Chiefs|" +
    "Raiders|Chargers|Rams|Dolphins|Vikings|Patriots|Saints|Giants|Jets|Eagles|Steelers|49ers|Seahawks|Buccaneers|Titans|Commanders|" +
    "Vaqueros de Dallas|Acereros|Empacadores|Halcones|Cuervos|Osos de Chicago|Delfines|Vikingos|Patriotas|Santos de Nueva Orleans|Gigantes de Nueva York|Águilas de Filadelfia|Jefes de Kansas";
  var NBA = "Lakers|Bulls|Celtics|Warriors|Spurs|Heat|Knicks|Rockets|76ers|Cavaliers|Mavericks|Bucks|Pistons|Magic de Orlando|Suns|Nuggets|" +
    "Raptors|Clippers|Thunder|Jazz|Kings de|Pelicans|Grizzlies|Hawks|Hornets|Nets|Pacers|Timberwolves|Trail Blazers|Wizards";
  var MLB = "Yankees|Dodgers|Medias Rojas|Red Sox|Cachorros|Cubs|Mets|Astros|Bravos de Atlanta|Cardenales de San Luis|Gigantes de San Francisco|" +
    "Padres de San Diego|Marineros|Mariners|Azulejos|Blue Jays|Orioles|Rays|Guardianes|Tigres de Detroit|Mellizos|Twins|Reales de Kansas|" +
    "Atléticos|Angelinos|Rangers de Texas|Filis|Phillies|Nacionales de Washington|Marlins|Piratas de Pittsburgh|Rojos de Cincinnati|Cerveceros|Rockies|Diamondbacks|White Sox|Medias Blancas";
  // el primero que coincide gana: béisbol, básquet y hockey van antes que el americano porque comparten
  // nombres de equipos (Giants, Cardinals, Panthers), y todos van antes que el fútbol
  var REGLAS = [
    ["beisbol", new RegExp("[Bb]éisbol|[Bb]eisbol|Grandes Ligas|MLB|pelotero|jonr|conectó|Serie Mundial|ponches|lanzador|pitcher|bases|" + MLB)],
    ["basquet", new RegExp("NBA|WNBA|[Bb]ásquet|[Bb]asquet|[Bb]aloncesto|" + NBA)],
    ["hockey", /NHL|hockey/i],
    ["americano", new RegExp("NFL|Super Bowl|mariscal de campo|quarterback|touchdown|fútbol americano|yardas|" + NFL)],
    ["golf", /golf|LPGA/i],
    ["tenis", /tenis|ATP|WTA|Grand Slam|Roland Garros|Wimbledon|raqueta/i],
    ["f1", /Fórmula 1|Gran Premio|automovilismo|NASCAR|IndyCar/i],
    ["lucha", /lucha libre|luchador|WWE/i],
    ["box", /box|combate|arte marcial|UFC/i],
    ["futbol", /fútbol|futbol|Liga MX|LaLiga|Premier|Bundesliga|Serie A|Ligue 1|Balón de Oro|Concacaf|MLS|Libertadores|Champions|Mundial|Copa del Mundo|gol|portero|selección|club|director técnico|entrenador|Real Madrid|Barcelona/i],
    ["olimpico", /olímpic|Olímpic|medall|atletismo|natación|gimnasia|salto|metros|ciclismo/i]
  ];

  // color del tinte y del ícono de cada deporte
  var TINTE = {
    futbol: [63, 163, 77], americano: [160, 82, 45], basquet: [240, 138, 36], beisbol: [216, 52, 58], hockey: [90, 169, 230],
    golf: [108, 194, 106], tenis: [198, 220, 58], f1: [120, 126, 150], lucha: [155, 89, 208], box: [226, 60, 82],
    olimpico: [246, 193, 45], otro: [43, 179, 163]
  };
  var NOMBRE = {
    futbol: ["Fútbol", "Soccer"], americano: ["Fútbol americano", "American football"], basquet: ["Básquetbol", "Basketball"],
    beisbol: ["Béisbol", "Baseball"], hockey: ["Hockey", "Hockey"], golf: ["Golf", "Golf"], tenis: ["Tenis", "Tennis"],
    f1: ["Fórmula 1", "Formula 1"], lucha: ["Lucha libre", "Wrestling"], box: ["Box", "Boxing"],
    olimpico: ["Olímpicos", "Olympics"], otro: ["Deportes", "Sports"]
  };

  function deporteDe(q) {
    for (var i = 0; i < REGLAS.length; i++) if (REGLAS[i][1].test(q)) return REGLAS[i][0];
    return "otro";
  }

  // ---------- dibujos (rejilla de 16 × 16, con un punto libre alrededor para el contorno) ----------
  var T = 16, BLANCO = "#f4f6fb", TINTA = "#2b2f4a";
  // óvalo girado: para el balón de americano
  function elGirado(g, cx, cy, rx, ry, ang, col) {
    var cs = Math.cos(ang), sn = Math.sin(ang);
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
      var dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
      if (u * u + v * v <= 1) g.px(x, y, col);
    }
  }
  // arco de un círculo, solo encima de lo ya pintado (costuras de las pelotas)
  function arco(g, cx, cy, r, col, salto) {
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
      var d = Math.sqrt(Math.pow(x + 0.5 - cx, 2) + Math.pow(y + 0.5 - cy, 2));
      if (Math.abs(d - r) < 0.55 && g.at(x, y) && (!salto || (x + y) % 2 === 0)) g.px(x, y, col);
    }
  }
  // mancha redonda que solo pinta encima de la pelota (los parches negros del balón de fútbol)
  function encima(g, cx, cy, r, col) {
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
      if (Math.pow(x + 0.5 - cx, 2) + Math.pow(y + 0.5 - cy, 2) <= r * r && g.at(x, y)) g.px(x, y, col);
    }
  }
  var DIBUJOS = {
    futbol: function (g) {
      g.el(8, 8, 6.6, 6.6, BLANCO);
      g.po([8, 5.6, 10.3, 7.3, 9.4, 10, 6.6, 10, 5.7, 7.3], TINTA);
      encima(g, 8, 0.6, 2.2, TINTA); encima(g, 15, 6.4, 2.2, TINTA); encima(g, 1, 6.4, 2.2, TINTA);
      encima(g, 12.6, 14.6, 2.2, TINTA); encima(g, 3.4, 14.6, 2.2, TINTA);
    },
    americano: function (g) {
      elGirado(g, 8, 8, 7, 4.3, -0.62, "#9a5428");
      g.ln(4.3, 11, 5.4, 9.7, BLANCO); g.ln(10.6, 6.3, 11.7, 5, BLANCO);
      g.ln(6.3, 9.6, 9.8, 6.4, BLANCO);
      g.px(6, 8, BLANCO); g.px(8, 9, BLANCO); g.px(7, 7, BLANCO); g.px(9, 8, BLANCO); g.px(8, 6, BLANCO); g.px(10, 7, BLANCO);
    },
    basquet: function (g) {
      g.el(8, 8, 6.6, 6.6, "#f08a24");
      g.ln(8, 1, 8, 14, TINTA); g.ln(1, 8, 14, 8, TINTA);
      arco(g, -1.5, 8, 7.4, TINTA); arco(g, 17.5, 8, 7.4, TINTA);
    },
    beisbol: function (g) {
      g.el(8, 8, 6.6, 6.6, BLANCO);
      arco(g, -2.2, 8, 7.6, "#d8343a"); arco(g, 18.2, 8, 7.6, "#d8343a");
      arco(g, -2.2, 8, 6.6, "#e8707a", true); arco(g, 18.2, 8, 6.6, "#e8707a", true);
    },
    tenis: function (g) {
      g.el(8, 8, 6.6, 6.6, "#d5ea3a");
      arco(g, -3, 8, 7.8, BLANCO); arco(g, 19, 8, 7.8, BLANCO);
    },
    golf: function (g) {
      g.el(8, 13, 6.6, 2.3, "#5bb04a");
      g.ln(6, 2, 6, 12, "#cfd6de");
      g.po([7, 2, 13, 4.5, 7, 7], "#e3363b");
      g.el(10.5, 12.6, 1.4, 1.2, BLANCO);
    },
    f1: function (g) {
      g.ln(3, 2, 3, 14, "#8a90a8", 2);
      for (var y = 0; y < 4; y++) for (var x = 0; x < 5; x++) {
        g.re(5 + x * 2, 2 + y * 2 + (x % 2 ? 0 : 0), 2, 2, (x + y) % 2 ? TINTA : BLANCO);
      }
    },
    lucha: function (g) {
      g.el(8, 8.4, 6.2, 6.8, "#3f6fd6");
      g.po([8, 2, 9.6, 5.4, 8, 4.6, 6.4, 5.4], BLANCO);
      g.po([2.6, 6, 7.4, 7.2, 6.6, 10, 3.2, 8.6], BLANCO); g.po([13.4, 6, 8.6, 7.2, 9.4, 10, 12.8, 8.6], BLANCO);
      g.re(4, 7, 3, 2, TINTA); g.re(9, 7, 3, 2, TINTA);
      g.el(8, 12.4, 2.2, 1.4, BLANCO); g.re(7, 12, 2, 1, TINTA);
    },
    box: function (g) {
      g.el(8.5, 6.6, 5.6, 5.2, "#e23c52");
      g.el(4, 8.6, 2.2, 2.6, "#e23c52");
      g.re(5, 11, 8, 4, BLANCO);
      g.ln(5, 12, 12, 12, "#cfd6de");
    },
    hockey: function (g) {
      g.ln(11, 1, 6, 11, "#c98a4b", 2);
      g.re(2, 11, 6, 2, "#c98a4b");
      g.el(11.5, 12.5, 3, 1.6, TINTA);
    },
    olimpico: function (g) {
      g.po([3, 1, 7, 1, 9, 7, 7, 8], "#3f8fd6");
      g.po([13, 1, 9, 1, 7, 7, 9, 8], "#e3363b");
      g.el(8, 10.5, 4.4, 4.4, "#f6c12d");
      g.el(8, 10.5, 2.4, 2.4, "#ffe680");
    },
    otro: function (g) {
      g.re(4, 2, 8, 5, "#f6c12d"); g.el(8, 6.5, 4, 3.4, "#f6c12d");
      g.ln(2, 3, 2, 5, "#f6c12d"); g.ln(13, 3, 13, 5, "#f6c12d");
      g.re(7, 9, 2, 3, "#d99a12");
      g.re(5, 12, 6, 2, "#7a4a28");
    }
  };
  var cache = {};
  function icono(id, px) {
    if (!cache[id]) {
      var P = Corgi.pixel, g = P.lienzo(T, T);
      DIBUJOS[id](g);
      cache[id] = P.svgDe(P.terminar(g, { plano: { "#2b2f4a": 1 } }));
    }
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 ' + T + " " + T + '" shape-rendering="crispEdges" aria-hidden="true">' + cache[id] + "</svg>";
  }

  // pone o quita el ícono y el tinte en el recuadro de la consigna (caja = .ask)
  function marcar(caja, p) {
    if (!caja) return;
    var viejo = caja.querySelector(".dep-icono");
    if (!p || p.cat !== "deportes") {
      if (viejo) viejo.remove();
      caja.removeAttribute("data-deporte");
      return;
    }
    var id = deporteDe(p.q), c = TINTE[id], en = document.documentElement.lang === "en";
    caja.setAttribute("data-deporte", id);
    caja.style.setProperty("--dep-tinte", "rgba(" + c.join(",") + ",.2)");
    caja.style.setProperty("--dep-color", "rgb(" + c.join(",") + ")");
    if (!viejo) { viejo = document.createElement("span"); viejo.className = "dep-icono"; caja.appendChild(viejo); }
    viejo.title = NOMBRE[id][en ? 1 : 0];
    viejo.innerHTML = icono(id, 32);
  }

  root.DeporteIcono = { marcar: marcar, deporteDe: deporteDe, icono: icono };
})(window);
