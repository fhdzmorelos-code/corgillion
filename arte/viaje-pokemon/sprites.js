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
    if (datos.compactas) hojas.push(cargarCompactas(datos.compactas));
    return Promise.all(hojas.concat(alternas));
  });
  root.SpritesViaje = { pintar: pintar, listo: listo, disponible: function (id) { return !!fichas[id]; } };
})(window);
