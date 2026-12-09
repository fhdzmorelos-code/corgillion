(function (root) {
  "use strict";

  // Las cuatro filas van de frente, izquierda, derecha y espalda. La obra original se conserva intacta.
  var manifiesto = new URL(document.currentScript.getAttribute("data-manifiesto"), document.baseURI);
  var base = new URL("sprites/", manifiesto), fichas = {};

  function ruta(archivo) {
    var url = new URL(archivo, base);
    url.search = manifiesto.search;
    return url.href;
  }

  function imagen(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("No se pudo cargar " + url)); };
      img.src = url;
    });
  }

  function raster(origen, gif, quitarVerde) {
    var cv = document.createElement("canvas");
    cv.width = gif ? origen.displayWidth : origen.width;
    cv.height = gif ? origen.displayHeight : origen.height;
    var ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(origen, 0, 0);
    var pix = ctx.getImageData(0, 0, cv.width, cv.height);
    if (quitarVerde) {
      for (var i = 0; i < pix.data.length; i += 4) {
        var r = pix.data[i], g = pix.data[i + 1], b = pix.data[i + 2];
        if (g > 115 && g - r > 35 && g - b > 30) pix.data[i + 3] = 0;
      }
      ctx.putImageData(pix, 0, 0);
    }
    return { cv: cv, datos: pix.data };
  }

  function celda(lamina, nx, ny, col, fila, margen) {
    var w = lamina.cv.width, h = lamina.cv.height, datos = lamina.datos;
    var a = Math.round(col * w / nx), b = Math.round((col + 1) * w / nx);
    var c = Math.round(fila * h / ny), d = Math.round((fila + 1) * h / ny);
    a += margen || 0; b -= margen || 0;
    var izq = b, der = a - 1, arriba = d, abajo = c - 1;
    for (var y = c; y < d; y++) for (var x = a; x < b; x++) if (datos[(y * w + x) * 4 + 3] > 80) {
      izq = Math.min(izq, x); der = Math.max(der, x);
      arriba = Math.min(arriba, y); abajo = Math.max(abajo, y);
    }
    if (der < izq) return null;
    return { cv: lamina.cv, x: izq, y: arriba, w: der - izq + 1, h: abajo - arriba + 1 };
  }

  function preparar(id, vistas, alto, duración) {
    var máximo = 0;
    vistas.forEach(function (fila) { fila.forEach(function (f) { if (f) máximo = Math.max(máximo, f.h); }); });
    if (!máximo) throw new Error("La lámina no contiene un sprite visible: " + id);
    fichas[id] = { vistas: vistas, escala: alto / máximo, duración: duración || 160 };
  }

  function cargarHoja(id, hoja) {
    return imagen(ruta(hoja[0])).then(function (img) {
      var lam = raster(img, false, id === "bianca"), vistas = [];
      for (var y = 0; y < 4; y++) {
        var fila = [];
        for (var x = 0; x < 4; x++) fila.push(celda(lam, hoja[2] || 4, hoja[3] || 4, x + (hoja[4] || 0), y, id === "bianca" ? 3 : 0));
        vistas.push(fila);
      }
      preparar(id, vistas, hoja[1]);
    });
  }

  function cargarCompactas(grupo) {
    return imagen(ruta(grupo.archivo)).then(function (img) {
      var lado = 32;
      if (img.width !== lado * 2 || img.height !== grupo.nombres.length * lado * 4) {
        throw new Error("Tamaño inesperado de la hoja de sprites: " + grupo.archivo);
      }
      grupo.nombres.forEach(function (id, i) {
        var vistas = [];
        for (var dirección = 0; dirección < 4; dirección++) {
          // La celda completa conserva los desplazamientos dibujados entre cuadros.
          var y = (i * 4 + dirección) * lado;
          vistas.push([{ cv: img, x: 0, y: y, w: lado, h: lado }, { cv: img, x: lado, y: y, w: lado, h: lado }]);
        }
        preparar(id, vistas, lado / 2, 180);
      });
    }).catch(function (error) {
      console.warn("No se pudieron cargar los sprites adicionales del viaje Pokémon.", error);
    });
  }

  function gif(url) {
    if (!root.ImageDecoder) return imagen(url).then(function (img) { return { láminas: [raster(img)], duración: 160 }; });
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("No se pudo cargar " + url);
      return r.arrayBuffer();
    }).then(function (data) {
      var lector = new ImageDecoder({ type: "image/gif", data: data }), láminas = [], tiempo = 0;
      return lector.tracks.ready.then(function () {
        var cuenta = lector.tracks.selectedTrack.frameCount, cadena = Promise.resolve();
        for (var i = 0; i < cuenta; i++) (function (n) {
          cadena = cadena.then(function () { return lector.decode({ frameIndex: n }); }).then(function (r) {
            tiempo += (r.image.duration || 160000) / 1000;
            láminas.push(raster(r.image, true));
            r.image.close();
          });
        })(i);
        return cadena;
      }).then(function () {
        lector.close();
        return { láminas: láminas, duración: Math.max(75, tiempo / láminas.length) };
      }, function (e) { lector.close(); throw e; });
    }).catch(function () { return imagen(url).then(function (img) { return { láminas: [raster(img)], duración: 160 }; }); });
  }

  function cargarAlterna(nombre, a) {
    return gif(ruta(nombre)).then(function (g) {
      a.nombres.forEach(function (id, i) {
        if (!id) return;
        var cuadros = g.láminas.map(function (lam) { return celda(lam, a.columnas, a.filas, i % a.columnas, Math.floor(i / a.columnas)); });
        preparar(id, [cuadros], a.alto, g.duración);
      });
    });
  }

  // Atlas de una región (Kanto, Johto, Hoenn, Sinnoh), recortado de las hojas de overworlds del dueño con
  // referencias/overworlds.py. Cada Pokémon es un bloque de 2 x 4 cuadros de 32 px:
  // columna 0 = espalda (2 cuadros) y frente (2); columna 1 = izquierda (2) y derecha (2).
  var ESCALA_REGIÓN = 0.75;
  function cargarRegión(región, a) {
    return imagen(ruta(a.archivo)).then(function (img) {
      var lam = raster(img), nx = lam.cv.width / 32, ny = lam.cv.height / 32, pref = región.toLowerCase() + "_";
      a.nombres.forEach(function (n, i) {
        var bx = (i % a.por_fila) * 2, by = Math.floor(i / a.por_fila) * 4;
        function f(c, r) { return celda(lam, nx, ny, bx + c, by + r); }
        var vistas = [[f(0, 2), f(0, 3)], [f(1, 0), f(1, 1)], [f(1, 2), f(1, 3)], [f(0, 0), f(0, 1)]], máximo = 0;
        vistas.forEach(function (fila) { fila.forEach(function (c) { if (c) máximo = Math.max(máximo, c.h); }); });
        if (máximo) preparar(pref + n, vistas, máximo * ESCALA_REGIÓN, 230);
      });
    }).catch(function (e) { console.warn("No se cargaron los Pokémon de " + región, e); });
  }

  // Entrenadores de la hoja de Dragoon: bloques de 3 x 4 cuadros (filas: frente, izquierda, derecha, espalda;
  // columnas: parado, paso 1, paso 2). Al caminar: parado, paso 1, parado, paso 2.
  var entrenadores = [];
  function cargarEntrenadores(a) {
    return imagen(ruta(a.archivo)).then(function (img) {
      var lam = raster(img), nx = lam.cv.width / 32, ny = lam.cv.height / 32;
      a.nombres.forEach(function (n, i) {
        var bx = (i % a.por_fila) * 3, by = Math.floor(i / a.por_fila) * 4, vistas = [], máximo = 0;
        for (var r = 0; r < 4; r++) {
          var quieto = celda(lam, nx, ny, bx, by + r);
          vistas.push([quieto, celda(lam, nx, ny, bx + 1, by + r), quieto, celda(lam, nx, ny, bx + 2, by + r)]);
        }
        vistas.forEach(function (fila) { fila.forEach(function (c) { if (c) máximo = Math.max(máximo, c.h); }); });
        if (máximo) { preparar(n, vistas, máximo * ESCALA_REGIÓN, 150); entrenadores.push(n); }
      });
    }).catch(function (e) { console.warn("No se cargaron los entrenadores", e); });
  }

  // Pokémon grandes que vuelan de frente (Lugia, Ho-Oh): una fila de cuadros por Pokémon. Quedan como extra_<nombre>.
  function cargarGrandes(a) {
    return imagen(ruta(a.archivo)).then(function (img) {
      var lam = raster(img), nx = lam.cv.width / a.celda, ny = lam.cv.height / a.celda;
      a.nombres.forEach(function (n, i) {
        var fila = [], máximo = 0;
        for (var c = 0; c < nx; c++) { var f = celda(lam, nx, ny, c, i); if (f) { fila.push(f); máximo = Math.max(máximo, f.h); } }
        if (máximo) preparar("extra_" + n, [fila], máximo * 0.6, 170);
      });
    }).catch(function (e) { console.warn("No se cargaron los Pokémon grandes", e); });
  }

  function pintar(ctx, id, x, piso, dirección, tiempo, camina, distancia) {
    var s = fichas[id];
    if (!s) return;
    var direcciones = { frente: 0, izquierda: 1, derecha: 2, espalda: 3 };
    var fila = s.vistas[direcciones[dirección]] || s.vistas[0];
    var indice = camina ? Math.floor(tiempo * 1000 / s.duración) % fila.length : 0;
    var f = fila[indice] || fila[0];
    if (!f) return;
    var escala = s.escala * (distancia || 1);
    var w = Math.max(1, Math.round(f.w * escala)), h = Math.max(1, Math.round(f.h * escala));
    var reflejo = s.vistas.length === 1 && dirección === "izquierda";
    if (reflejo) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); x = 0; }
    ctx.drawImage(f.cv, f.x, f.y, f.w, f.h, Math.round(x - w / 2), Math.round(piso - h), w, h);
    if (reflejo) ctx.restore();
  }

  var listo = fetch(manifiesto.href).then(function (r) {
    if (!r.ok) throw new Error("No se pudo cargar el manifiesto de sprites");
    return r.json();
  }).then(function (datos) {
    var hojas = Object.keys(datos.hojas).map(function (id) { return cargarHoja(id, datos.hojas[id]); });
    var alternas = Object.keys(datos.alternas).map(function (nombre) { return cargarAlterna(nombre, datos.alternas[nombre]); });
    var regiones = Object.keys(datos.regiones || {}).map(function (r) { return cargarRegión(r, datos.regiones[r]); });
    if (datos.compactas) hojas.push(cargarCompactas(datos.compactas));
    if (datos.extras) regiones.push(cargarRegión("Extra", datos.extras));
    if (datos.entrenadores) regiones.push(cargarEntrenadores(datos.entrenadores));
    if (datos.grandes) regiones.push(cargarGrandes(datos.grandes));
    return Promise.all(hojas.concat(alternas, regiones));
  });
  root.SpritesViaje = { pintar: pintar, listo: listo, disponible: function (id) { return !!fichas[id]; },
    entrenadores: function () { return entrenadores; } };
})(window);
