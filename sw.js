// Corgillion sin internet: este service worker guarda en el teléfono todo lo que usa la página.
// - La página (index.html) se pide primero a internet, con un límite de 4 s; si no hay conexión, sale la guardada.
//   Cada vez que llega una página nueva (por ejemplo, con las consignas del diario de hoy) se guardan los archivos
//   que pide y se borran los de versiones viejas.
// - Los demás archivos llevan ?v= en su dirección, así que nunca cambian: salen directo de lo guardado.
// - Lo de otros sitios (marcador en línea, Wikipedia) no se toca; las fuentes de Google se guardan la primera vez.
var CACHE = "corgillion";
var FIJOS = ["manifest.webmanifest", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png", "arte/viaje-pokemon/creditos.html?v=7"];
var FUENTES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

function abs(u) { return new URL(u, self.registration.scope).href; }
var PAGINA = function () { return abs("./"); };

// archivos propios que pide la página: src="..." y href="..."
function archivosDe(html) {
  var out = [], re = /(?:src|href)="([^"#]+)"/g, m;
  while ((m = re.exec(html))) if (!/^(https?:|data:|mailto:|\/\/)/.test(m[1])) out.push(abs(m[1]));
  return out;
}

function archivosDelViaje(html, cache) {
  var m = /data-manifiesto="([^"]+)"/.exec(html);
  if (!m) return Promise.resolve([]);
  var manifiesto = new URL(abs(m[1]));
  var base = new URL("sprites/", manifiesto);
  return cache.match(manifiesto.href).then(function (r) {
    if (r) return r.json();
    return fetch(manifiesto.href).then(function (respuesta) {
      if (!respuesta.ok) throw new Error("No se pudo guardar el manifiesto de sprites");
      return respuesta.clone().json().then(function (datos) {
        return cache.put(manifiesto.href, respuesta).then(function () { return datos; });
      });
    });
  }).then(function (datos) {
    var nombres = Object.keys(datos.hojas).map(function (id) { return datos.hojas[id][0]; });
    if (datos.compactas) nombres.push(datos.compactas.archivo);
    Object.keys(datos.regiones || {}).forEach(function (región) { nombres.push(datos.regiones[región].archivo); });
    ["extras", "entrenadores", "grandes"].forEach(function (k) { if (datos[k]) nombres.push(datos[k].archivo); });
    return [manifiesto.href].concat(nombres.concat(Object.keys(datos.alternas)).map(function (nombre) {
      var ruta = new URL(nombre, base);
      ruta.search = manifiesto.search;
      return ruta.href;
    }));
  });
}

// guarda los archivos nuevos de una página y borra los que ya no usa
function ponerAlDia(html) {
  return caches.open(CACHE).then(function (c) {
    return archivosDelViaje(html, c).then(function (viaje) {
      var quiero = archivosDe(html).concat(FIJOS.map(abs), viaje), set = {};
      quiero.forEach(function (u) { set[u] = 1; });
      set[PAGINA()] = 1;
      return c.keys().then(function (keys) {
        var ya = {};
        keys.forEach(function (k) { ya[k.url] = 1; });
        var borrar = keys.filter(function (k) { return k.url.indexOf(self.registration.scope) === 0 && !set[k.url]; });
        var faltan = quiero.filter(function (u) { return !ya[u]; });
        return Promise.all(faltan.map(function (u) {
          var necesario = viaje.indexOf(u) !== -1 || u.indexOf(abs("arte/viaje-pokemon/")) === 0;
          return fetch(u).then(function (r) {
            if (r.ok) return c.put(u, r);
            if (necesario) throw new Error("No se pudo guardar " + u);
          }).catch(function (error) { if (necesario) throw error; });
        })).then(function () { return Promise.all(borrar.map(function (k) { return c.delete(k); })); });
      });
    });
  });
}

function paginaDeInternet() {
  return new Promise(function (ok, mal) {
    var t = setTimeout(function () { mal(new Error("lento")); }, 4000);
    fetch(PAGINA(), { cache: "no-store" }).then(function (r) { clearTimeout(t); r.ok ? ok(r) : mal(new Error(r.status)); }, function (e) { clearTimeout(t); mal(e); });
  });
}

function guardarPagina(r) {
  var copia = r.clone();
  return r.text().then(ponerAlDia).then(function () {
    return caches.open(CACHE).then(function (c) { return c.put(PAGINA(), copia); });
  });
}

self.addEventListener("install", function (e) {
  e.waitUntil(fetch(PAGINA(), { cache: "no-store" }).then(guardarPagina).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = req.url, propio = url.indexOf(self.registration.scope) === 0;

  var ruta = url.split("?")[0];
  if (propio && (ruta === PAGINA() || ruta === abs("index.html"))) {
    var enRed = paginaDeInternet().then(function (r) { return { respuesta: r, copia: r.clone() }; });
    e.waitUntil(enRed.then(function (p) { return guardarPagina(p.copia); }).catch(function () {}));
    e.respondWith(enRed.then(function (p) { return p.respuesta; }).catch(function () {
      return caches.match(PAGINA()).then(function (r) { return r || new Response("Sin conexión", { status: 503 }); });
    }));
    return;
  }
  if (propio || FUENTES.test(url)) {
    e.respondWith(caches.match(req).then(function (hay) {
      if (hay) return hay;
      return fetch(req).then(function (r) {
        if (r.ok || r.type === "opaque") { var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copia); }); }
        return r;
      });
    }));
  }
});
