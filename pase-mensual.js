// Desfile de medianoche. Primer pase mensual.
(function (root) {
  "use strict";

  var C = root.Corgi, px = C.pixel;
  var lista = [
    ["tono","Azul laguna","Lagoon blue","#1688e5","#ff7665","Laguna y coral","Lagoon & coral",0],
    ["tono","Mandarina","Tangerine","#ff872e","#ffeab2","Mandarina y crema","Tangerine & cream",0],
    ["emote","Rebote","Bounce","rebote"],
    ["tono","Rosa chicle","Bubblegum","#ff85bc","#9c1646","Chicle y cereza","Bubblegum & cherry",0],
    ["clasica","Cometa koi","Koi kite",2],
    ["tono","Lavanda","Lavender","#ac91fa","#fff096","Lavanda y limón","Lavender & lemon",0],
    ["emote","¡Guau!","Woof!","guau"],
    ["tono","Menta","Mint","#68ecc0","#6a3842","Menta y cacao","Mint & cocoa",0],
    ["estela","Estrellitas","Little stars","estrellas"],
    ["geografia","Avión de papel","Paper plane",4],
    ["tono","Azul marino","Navy","#253a83","#ffc34a","Azul marino y dorado","Navy & gold",2],
    ["emote","Corazones","Hearts","corazones"],
    ["estela","Burbujas","Bubbles","burbujas"],
    ["tono","Cielo","Sky blue","#7edaff","#b9442c","Cielo y terracota","Sky & terracotta",1],
    ["historia","Locomotora de vapor","Steam locomotive",17],
    ["tono","Ciruela","Plum","#863881","#53dbad","Ciruela y jade","Plum & jade",1],
    ["estela","Hojas","Leaves","hojas"],
    ["emote","Bailecito","Little dance","baile"],
    ["tono","Rosa frambuesa","Raspberry","#e83585","#23234b","Frambuesa y noche","Raspberry & midnight",1],
    ["tono","Salmón","Salmon","#ff9a7a","#12545e","Salmón y petróleo","Salmon & teal",1],
    ["estela","Confeti","Confetti","confeti"],
    ["emote","Siesta","Nap","siesta"],
    ["tono","Violeta eléctrico","Electric violet","#6d30fa","#c2fc51","Violeta y lima","Violet & lime",2],
    ["tono","Cobre","Copper","#b45e3a","#50e2e2","Cobre y turquesa","Copper & turquoise",2],
    ["deportes","Tabla de surf nocturno","Midnight surfboard",25],
    ["tono","Azul glaciar","Glacier","#b8f6ff","#3641ad","Glaciar y zafiro","Glacier & sapphire",2],
    ["emote","Voltereta","Backflip","voltereta"],
    ["tono","Obsidiana","Obsidian","#272537","#ffda72","Obsidiana y dorado","Obsidian & gold",3],
    ["estela","Arcoíris","Rainbow","arcoiris"],
    ["raza","Pecas, el dálmata","Pecas the Dalmatian",30]
  ];
  var K = "#1b1f3b", W = "#fff9e9", S = "#bed4e9", M = "#6175a0", N = "#383859",
      Y = "#ffca44", O = "#e98434", R = "#eb4855", D = "#a12749", P = "#ff86a8", F = "#ffdbab",
      A = "#56e3dc", T = "#199d9e", B = "#3474cc", H = "#87dfff", V = "#7855c2", L = "#c196ff",
      G = "#57bf78", J = "#1f786e", U = "#94543d", Z = "#cf8551";
  var g, modelos = [], cache = [], perros = {};
  // Cada capa se pinta una sola vez. El CSS mueve las piezas sobre su propio eje.
  function arte(fn) {
    g = px.lienzo(96, 76);
    fn();
    return px.svgDe(px.terminar(g, { sombra: false }));
  }
  function r(x, y, w, h, c) { g.re(x, y, w, h, c); }
  function o(x, y, a, b, c) { g.el(x, y, a, b, c); }
  function e(x, y, a, b, c) { g.elb(x, y, a, b, c, K); }
  function p(c, pts) { g.po(pts, c); }
  function l(c, t, pts) {
    for (var i = 2; i < pts.length; i += 2) g.ln(pts[i-2], pts[i-1], pts[i], pts[i+1], c, t);
  }
  function ojo(x, y, w) {
    o(x, y, w, w + 1, K); r(x - 1, y - 2, 2, 2, W);
  }
  function estrella(x, y, c, m) {
    r(x - m, y, m * 2 + 1, 1, c); r(x, y - m, 1, m * 2 + 1, c);
    if (m > 2) r(x - 1, y - 1, 3, 3, c);
  }
  function grupo(t, s) { return '<g transform="' + t + '">' + s + '</g>'; }
  function mover(tipo, s, x, y, retraso) {
    return '<g class="dm-' + tipo + '" style="transform-origin:' + (x || 0) + 'px ' + (y || 0) +
      'px;animation-delay:-' + (retraso || 0) + 's">' + s + '</g>';
  }
  function brillos(pts, color) {
    return pts.map(function (v, i) {
      return mover("luz", arte(function () { estrella(v[0], v[1], color || Y, v[2] || 3); }), v[0], v[1], .39 * i);
    }).join("");
  }
  function piloto(x, suelo, escala) {
    var k = escala || 1.5;
    return grupo("translate(" + (x - k * 12) + " " + (suelo - k * 24) + ") scale(" + k + ")", "@P@");
  }
  function manos(x, y, distancia) {
    return arte(function () {
      [-1, 1].forEach(function (d) {
        var u = x + (distancia || 9) * d;
        e(u, y, 4, 3.5, W); r(u - 2, y + 1, 4, 1, S); r(u, y, 1, 1, S);
      });
    });
  }
  function rueda(x, y, radio, c) {
    return arte(function () {
      e(x, y, radio, radio, N); o(x, y, radio-2, radio-2, c || S);
      if (radio > 6) e(x, y, radio-4, radio-4, M);
    }) + mover("gira", arte(function () {
      var a = radio - 2;
      if (radio > 5) {
        l(W, 1, [x-a,y,x+a,y]); l(W, 1, [x,y-a,x,y+a]);
        e(x, y, 3, 3, c || Y);
      } else { r(x - 1, y - 1, 2, 2, K); r(x + a - 1, y - 1, 1, 2, W); }
      r(x, y - a, 2, 2, W);
    }), x, y);
  }
  function humo(x, y, color) {
    return [0, .42, .84].map(function (d) {
      return mover("humo", arte(function () {
        o(x, y, 4, 3, color || S); o(x + 2, y - 2, 3, 3, W);
      }), x, y, d);
    }).join("");
  }
  function agua(y) {
    return mover("ola", arte(function () {
      p(B,[5,y,17,y+2,29,y,65,y,77,y-5,91,y-3,81,y+3,58,y+6,25,y+5]);
      p(A,[8,y-2,24,y+1,48,y+2,72,y-2,81,y-6,91,y-4,79,y,68,y+3,26,y+4]);
      l(W,2,[13,y,31,y+2,49,y+2]); l(W,2,[66,y,81,y-6,89,y-5]);
    })) + mover("gota", arte(function () {
      o(13,y-6,3,2,H); o(6,y-10,2,2,W); o(84,y-11,2,3,A); o(90,y-9,2,1,W);
    }));
  }
  // 02 · Carpa de papel, cola articulada y cesta suspendida.
  modelos[2] = function (tono, acento) {
    var base = tono || R, sombra = tono ? C.mezcla(base,K,.46) : D;
    var luz = C.mezcla(base,W,.38);
    return mover("cola",arte(function () {
      p(acento || base,[24,16,4,7,9,17,4,26,25,21]);
      if (tono) p(sombra,[5,25,20,17,24,21]);
      l(Y,2,[7,11,20,17,7,23]);
    }),24,18) + arte(function () {
      l(U,1,[25,23,33,60]); l(U,1,[71,23,63,60]);
      e(51,17,33,12,base); o(51,22,25,6,acento || (tono ? C.mezcla(base,W,.68) : F));
      o(70,17,12,10,W); ojo(73,15,3);
      for (var x=28;x<60;x+=9) {
        o(x,16,5,6,sombra);
        o(x+2,14,5,6,tono ? (x%2 ? (acento || luz) : base) : (x%2 ? Y : W));
        if (tono) { r(x,10,4,1,W); r(x-1,11,1,2,W); }
      }
      r(79,13,4,10,O); r(80,15,2,6,K);
    }) + piloto(48,64,1.42) + arte(function () {
      p(U,[30,58,66,58,62,70,34,70]); r(31,58,34,4,Y); r(35,63,26,5,Z);
      for(var i=36;i<63;i+=5) r(i,63,2,5,F);
      e(48,64,4,4,acento || base);
    }) + manos(48,59);
  };
  // 04
  modelos[4] = function (tono, acento) {
    // El papel toma el mismo color en ambas alas. La luz separa los dobleces.
    var luz = tono ? C.mezcla(tono,W,.58) : W;
    var sombra = tono ? C.mezcla(tono,"#090a20",.32) : S;
    var pliegue = tono ? C.mezcla(tono,"#090a20",.56) : S;
    var ala = acento ? tono : tono ? C.mezcla(tono,W,.13) : W;
    return mover("planeo", arte(function () {
      p(sombra,[6,31,90,38,43,61]); p(ala,[6,31,90,38,36,46]);
      if (tono) l(luz,1,[9,32,30,34]);
      l(tono ? pliegue : B,1,[18,34,34,38,45,36]); r(23,34,3,3,R);
      if (tono) r(23,34,2,1,W);
    }) + piloto(47,44,1.5) + mover("pliegue",arte(function () {
      p(acento || tono || B,[8,64,90,38,45,66,35,54]); p(tono ? sombra : H,[10,63,90,38,34,55]);
      p(acento ? C.mezcla(acento,W,.44) : luz,[6,65,91,37,31,61]); l(tono ? sombra : T,2,[32,57,44,53,56,53,64,48]);
      if (tono) o(31,57,3.6,3.6,pliegue);
      o(31,57,3,3,R);
      if (tono) r(30,55,2,1,W);
      p(pliegue,[36,57,45,65,46,54,86,40]);
      if (tono) l(ala,1,[45,64,46,54]);
    }),80,41),50,44) + mover("racha",arte(function(){r(6,49,14,1,W);r(9,44,8,1,H);}));
  };
  // 17
  modelos[17] = function (tono, acento) {
    // La cabina y la caldera comparten color. Las piezas de latón quedan libres.
    var base = tono || J, sombra = tono ? C.mezcla(base,K,.46) : T;
    var borde = tono ? C.mezcla(base,K,.28) : R, luz = C.mezcla(base,W,.44);
    return humo(73,23) + arte(function(){
      r(11,14,43,43,base);r(15,17,35,27,sombra);
      r(8,11,49,5,tono ? sombra : D);r(11,10,43,3,acento || tono || R);
      r(13,13,40,2,acento || Y);r(49,36,33,21,tono ? base : T);e(72,43,11,12,base);
      if (tono) {
        r(12,17,1,25,luz);r(12,10,41,1,luz);
        r(52,38,26,2,luz);r(52,49,28,5,borde);r(52,52,27,2,sombra);
      }
      r(68,24,10,14,N);r(65,21,16,6,K);r(66,22,14,2,tono ? base : R);
      r(55,31,7,24,acento || Y);e(82,42,6,6,Y);o(83,41,3,3,W);
      p(acento || tono || R,[75,53,82,53,91,65,74,64]);
    })+piloto(32,46,1.24)+arte(function(){
      r(8,43,45,15,base);r(9,43,45,3,acento || Y);r(6,54,76,4,acento || borde);estrella(32,50,Y,3);
    })+manos(32,44)+rueda(22,59,11,tono || R)+rueda(46,59,11,tono || R)+rueda(69,60,9,Y)+
      mover("biela",arte(function(){r(21,58,48,3,S);[22,46,69].forEach(function(x){e(x,59,3,3,W);});}));
  };
  // 14
  modelos[14] = function (tono, acento) {
    function llanta(x) {
      return mover("gira",arte(function(){
        var i, a, u, v;
        e(x,56,15,15,K);o(x,56,13,13,Y);o(x,56,11,11,null);
        for(i=0;i<4;i++){a=i*Math.PI/4;u=Math.round(11*Math.cos(a));v=Math.round(11*Math.sin(a));l(M,1,[x-u,56-v,x+u,56+v]);}
        o(x,56,3,3,T);r(x-2,42,4,2,W);
      }),x,56);
    }
    return llanta(19)+llanta(76)+arte(function(){
      // El cuadro y la horquilla comparten esmalte al elegir una pintura.
      // La versión original conserva su horquilla turquesa.
      var base = tono || R, frente = acento || tono || T;
      function tubo(color, ancho, puntos, reflejo) {
        l(C.mezcla(color,K,.46),ancho+1,puntos);
        l(color,ancho,puntos);
        l(C.mezcla(color,W,.52),1,reflejo);
      }
      tubo(base,4,[19,56,47,56],[22,54,40,54]);
      tubo(acento || base,4,[19,56,36,39],[19,54,31,42]);
      tubo(base,4,[36,39,47,56],[38,41,44,50]);
      tubo(base,5,[47,56,67,38],[50,51,61,41]);
      tubo(acento || base,5,[36,40,67,38],[44,37,63,36]);
      tubo(frente,4,[76,56,64,30],[74,54,65,34]);
      e(19,56,2,2,S);e(76,56,2,2,S);
      r(24,38,20,4,K);r(26,38,15,2,U);r(56,27,12,3,N);e(69,31,4,4,Y);
      e(47,56,6,6,S);o(47,56,3,3,K);
    })+arte(function(){ l(N,2,[41,56,53,56]);e(53,56,3,3,W); })+
      // El corgi va sentado en el asiento, como en las otras monturas: sin pedalear
      piloto(35,41,1.42);
  };
  // 25
  modelos[25] = function (tono, acento) {
    return mover("ola",arte(function(){
      p(B,[5,58,9,34,19,21,35,23,38,30,26,28,21,37,27,47,50,57,84,60,67,67,23,67]);
      p(T,[8,58,12,33,22,26,17,38,23,50,53,63,17,62]);l(A,3,[9,42,14,29,22,23,33,25,36,30]);
      [13,19,26,33].forEach(function(x){o(x,23+Math.abs(23-x)/2,5,4,W);});
    }))+mover("surf",piloto(51,53,1.88)+arte(function(){
      // La pintura cubre la tabla completa. La ola y la espuma conservan su paleta.
      var base = tono || V, canto = [16,53,73,47,91,40,86,49,63,57,24,60];
      p(base,canto);
      if (tono) {
        p(acento || C.mezcla(base,K,.48),[21,57,62,54,87,46,86,49,63,57,24,60]);
        l(acento || C.mezcla(base,W,.42),2,[18,54,71,48,88,43]);
        l(C.mezcla(base,W,.8),1,[30,52,48,50]);
        l(C.mezcla(base,W,.8),1,[74,47,85,43]);
      } else {
        l(P,3,[18,54,71,48,88,43]);
        l(A,2,[29,57,66,53,82,48]);
      }
      estrella(65,51,acento || Y,3);
    }),50,51)+agua(61)+brillos([[11,22],[28,40],[73,22],[86,37],[42,62]],W);
  };
  // Cada combinación conserva el tono liso del nivel, incluso en partidas anteriores.
  function muestraColor(tono) {
    var par=tono.split("+");
    return par[1] ? "linear-gradient(135deg,"+par[0]+" 50%,"+par[1]+" 50%)" : par[0];
  }
  function premios(mes) {
    return lista.map(function (a, i) {
      var pintura = a[0] === "tono";
      var premio = { id: mes+"-"+(i+1), n:[a[1],a[2]], cat:a[0], nivel:i+1,
        tono:pintura ? a[3] : null, modelo:pintura ? null : a[3] };
      if (pintura && a[4]) {
        premio.liso = { n:premio.n, tono:a[3] };
        premio.tono = a[3]+"+"+a[4];
        premio.n = [a[5],a[6]];
        premio.rareza = a[7];
      }
      return premio;
    });
  }
  // La pintura se aplica antes de insertar al piloto, nunca sobre el pelaje.
  function dibujo(n, v, size, mini, tono) {
    if (n === 30) return perroSvg(size);
    // Los modelos con luces y sombras propias guardan una versión por tono.
    var clave = tono ? n + "-" + tono : n;
    if (!cache[clave]) {
      var par = (tono || "").split("+");
      cache[clave] = modelos[n](par[0], par[1]);
    }
    var s = cache[clave];
    if (n !== 30) {
      if (mini && !perros[v]) perros[v] = C.svg(v,24,"",null).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"");
      s = s.replace("@P@", mini ? perros[v] : C.svg(v,24).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,""));
    }
    return '<svg class="dm-sprite' + (mini ? ' dm-mini' : '') + '" width="' + size + '" height="' + Math.round(size*76/96) +
      '" viewBox="0 0 96 76" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
  }
  // La Bicicleta de ruta es la montura de Pokémon para todos (ya no es premio del pase)
  registrar({ cat:"pokemon", n:["Bicicleta de ruta","Road bike"], modelo:14 });
  var monturas = [];
  // (sin las monturas archivadas: se guardan para pases futuros)
  C.vehiculos.forEach(function (a,i) { if (!a.archivada) monturas.push({ nombre:a.name, globo:i }); });
  Object.keys(C.monturasCat).forEach(function(cat) {
    C.monturasCat[cat].forEach(function(id) { if (!(C.viajeros[id]||{}).archivada) monturas.push({nombre:C.nombresMontura[id][0],id:id}); });
  });
  lista.forEach(function(a){ if (a[0] !== "tono" && a[0] !== "raza" && a[0] !== "emote" && a[0] !== "estela") monturas.push({nombre:a[1],modelo:a[3]}); });
  function muestra(i, v, tono) {
    var m=monturas[i];
    if (!tono) tono=null;
    if (m.modelo) return dibujo(m.modelo,v,300,false,tono);
    if (m.id) return C.viajero(v,m.id,300,tono);
    return C.flyer(v,m.globo,140,"",tono);
  }
  var sel=0, veh=0, v=0, original=false, listaActual, metas;
  var categorias={pokemon:"Pokémon",clasica:"Clásica",geografia:"Geografía",historia:"Historia",deportes:"Deportes"};
  function opcion(a,i) {
    return '<option value="'+i+'">'+(a.nombre || a.name)+'</option>';
  }
  function panel(mes, hs, piloto, meta) {
    listaActual=premios(mes);
    listaActual.forEach(function(a,i){ a.faltan=obtenidos[a.nivel]?0:Math.max(0,meta(i)-hs); });
    v=piloto;
    metas=listaActual.map(function(a,i){return meta(i);});
    return '<div id="dm-pase"><header><h2>Desfile de medianoche</h2><span>Pase mensual · '+hs+' / 4500 huellas</span></header>'+
      '<div class="dm-columnas"><section class="dm-ficha"><div id="dm-vista" class="kennel"></div>'+
      '<div class="dm-pasos"><button data-dm="menos" aria-label="Anterior">‹</button><strong id="dm-nombre" aria-live="polite"></strong><button data-dm="mas" aria-label="Siguiente">›</button></div>'+
      '<p id="dm-info"></p><p id="dm-estado" aria-live="polite"></p><div class="dm-form"><label>Montura<select id="dm-veh">'+monturas.map(opcion).join("")+'</select></label>'+
      '<label>Corgi<select id="dm-v">'+C.variants.map(opcion).join("")+'</select></label></div>'+
      '<button class="dm-original" data-dm="original">Ver original</button></section>'+
      '<section class="dm-premios"><h3>24 colores · 5 monturas · 1 raza</h3>'+
      '<div class="dm-rejilla">'+listaActual.map(function(a,i){
        return '<button type="button" data-dm="'+i+'" aria-label="'+a.nivel+'. '+a.n[0]+'" title="'+a.n[0]+' · '+metas[i]+' huellas" class="'+(a.tono?'dm-tono':'dm-especial')+'">'+
          '<small>'+a.nivel+'</small>'+(a.tono?'<i style="--tono:'+muestraColor(a.tono)+'"></i>':dibujo(a.modelo,0,72,true))+
          (obtenidos[a.nivel] || metas[i]<=hs?'<b>✓</b>':'')+'</button>';
      }).join("")+'</div><p>Equipa los premios con ✓ en Mis mascotas y Monturas.</p></section></div></div>';
  }
  function actualizar() {
    var caja=document.getElementById("dm-pase");
    if (!caja) return;
    var a=listaActual[sel], tono=a.tono && !original ? a.tono : null;
    var m=document.getElementById("dm-veh"), p=document.getElementById("dm-v");
    var boton=caja.querySelector(".dm-original");
    m.value=veh; p.value=v; m.disabled=!a.tono; p.disabled=a.cat==="raza";
    m.parentNode.hidden=!a.tono; p.parentNode.hidden=p.disabled;
    boton.hidden=!a.tono;
    boton.disabled=!a.tono;
    boton.textContent=original?"Ver "+a.n[0]:"Ver original";
    document.getElementById("dm-vista").innerHTML=a.tono?muestra(veh,v,tono):dibujo(a.modelo,v,300,false,null);
    document.getElementById("dm-nombre").textContent=a.n[0];
    var tipo=a.tono?(original?"Original":a.n[0]):a.cat==="raza"?"Raza nueva":categorias[a.cat];
    document.getElementById("dm-info").textContent=(obtenidos[a.nivel]?"✓ ":"")+tipo+" · "+metas[sel]+" huellas · "+(sel<10?"Común":sel<20?"Épico":"Legendario");
    document.getElementById("dm-estado").textContent="Nivel "+a.nivel+" · "+(a.faltan ?
      (a.faltan===1?"Falta 1 huella":"Faltan "+a.faltan+" huellas") :
      "Disponible en "+(a.cat==="raza"?"Mis mascotas":"Monturas"));
    Array.prototype.forEach.call(caja.querySelectorAll(".dm-rejilla button"),function(b,i){ b.setAttribute("aria-pressed",i===sel?"true":"false"); });
  }
  function iniciar() {
    var caja=document.getElementById("dm-pase");
    if (!caja) return;
    caja.onclick=function(e){
      var b=e.target.closest("[data-dm]");
      if (!b) return;
      var k=b.dataset.dm;
      if(k==="original") original=!original;
      else {
        sel=k==="menos"?(sel+29)%30:k==="mas"?(sel+1)%30:+k;
        original=false;
        var a=listaActual[sel];
        if(a.modelo) monturas.forEach(function(m,i){ if(m.modelo===a.modelo) veh=i; });
      }
      actualizar();
    };
    caja.onchange=function(e){
      if(e.target.id==="dm-veh") veh=+e.target.value;
      if(e.target.id==="dm-v") v=+e.target.value;
      original=false; actualizar();
    };
    actualizar();
  }
  // El inventario es permanente. En este primer catálogo el contenido de cada
  // nivel se repite entre meses, pero la selección se guarda por ID de montura.
  // Pinturas iniciales del globo, el descapotable y el caza. No ocupan niveles del pase.
  var iniciales = [
    { n:["Rojo clásico","Classic red"], tono:"#e8423f" },
    { n:["Azul deportivo","Sport blue"], tono:"#1357b5" },
    { n:["Verde oliva","Olive green"], tono:"#64784d" }
  ];
  var obtenidos = {}, tonos = iniciales.slice(), equipo = {};
  // Pecas usa la misma cuadrícula 24x24 que los corgis (ojos, hocico, cuerpo y patas), con orejas caídas y manchas.
  var pixel = {
    name:"Pecas", desc:"Dálmata con collar rojo",
    pal:{F:"#efedf3", D:"#cdd1de", L:"#ffffff", W:"#ffffff", C:"#30303f", S:"#dde1ec", K:"#30303f", M:"#4f5068", G:"#585a74",
      a:"#d8343a", b:"#9c1f2b", y:"#f6c12d", manchas:true},
    base:[
      "........................",
      "........................",
      ".......OOOOOOOOOO.......",
      "..OOOOOFFCCFFFFFFOOOOO..",
      ".OKKKKKOFFFCFFCFOFFFFFO.",
      "OKKMKKKOFFFLLFFFOFFFCCFO",
      "OKMKKKOFCFLWWLFCGOFCFFFO",
      "OKMKOFFFFFLWWLFGGGGOFFCO",
      "OKKOFEEHFFWWWWFGHEEGOCFO",
      "OKKOFEEEFWWWWWWGEEEGOCFO",
      ".OKOBBFFWWWWWWWWGGBBOFO.",
      "..OODFFWWWNNNNWWWGGDOO..",
      "..OODWWWWWWNNWWWWCWDOO..",
      "...OWWCWWOWOOWOWWWWWO...",
      "....OOWWWWTTTTWWWWOO....",
      "...OFFOOWWTTTTWWOOFFO...",
      "..OFCFFSWWWWWWWWSFCFFO..",
      "..OFCCFSWWWWWWWWSFFCFO..",
      "..OFDFFWWWWWWWWWWFFDFO..",
      "..OFDFFWWWWWWWWWWFFCFO..",
      "..OFDFOWWWOWWOWWWOFCFO..",
      "..OFCFOWWWOWWOWWWOFFFO..",
      "..OWWWOWWWOOOOWWWOWWWO..",
      "...OOO.OOO....OOO.OOO..."
    ],
    acc:[[15,6,"bbaaaaaaaabb"],[16,11,"yy"],[17,11,"yy"]]
  };
  // Pecas como los corgis, aunque todavía no esté desbloqueado
  function perroSvg(size) {
    var i = C.variants.indexOf(pixel), prestado = i < 0;
    if (prestado) { C.variants.push(pixel); i = C.variants.length - 1; }
    var svg = C.svg(i, size, "dm-perro", null);
    if (prestado) C.variants.pop();
    return svg;
  }
  function registrar(a) {
    if (a.tono) { if (a.liso) tonos.push(a.liso); tonos.push(a); return; }
    if (a.cat==="emote" || a.cat==="estela") return;
    if (a.cat==="raza") {
      C.variants.push(pixel);
      C.slotPropio.push("cuello");
      return;
    }
    var id="desfile-"+a.modelo;
    if (a.cat==="clasica") {
      C.vehiculos.push({name:a.n[0], en:a.n[1], especial:function(v,w,cls,tono){
        return '<svg class="flyer-svg dm-koi '+(cls||"")+'" width="'+w+'" height="'+Math.round(w*80/48)+'" viewBox="0 0 48 80" aria-label="Cometa koi">'+
          grupo("translate(-14 10) scale(.79)",dibujo(a.modelo,v,96,false,tono))+'</svg>';
      }});
      return;
    }
    C.nombresMontura[id]=a.n;
    var w=a.cat==="historia"?124:a.cat==="deportes"?88:100;
    C.viajeros[id]={ w:w,h:Math.round(w*76/96),clase:"vj-desfile", draw:function(v,tono){
      return dibujo(a.modelo,v,w,false,tono);
    }};
    // El ciclista circula al nivel del camino de la categoría.
    if (a.modelo===14) C.viajeros[id].alto=[-54,-42];
    C.monturasCat[a.cat].push(id);
  }
  function sincronizar(save) {
    var ganados={};
    Object.keys(save.premiosTemp || {}).forEach(function(id){
      var m=/^(\d{4}-\d{2})-(\d+)$/.exec(id);
      if(m && save.premiosTemp[id]===m[1]) ganados[+m[2]]=true;
    });
    premios("").forEach(function(a){
      if(!ganados[a.nivel] || obtenidos[a.nivel]) return;
      registrar(a);
      obtenidos[a.nivel]=true;
    });
    equipo={};
    if (!save.tonosMontura || typeof save.tonosMontura!=="object") save.tonosMontura={};
    Object.keys(save.tonosMontura).forEach(function(id){
      var elegido=save.tonosMontura[id];
      if(tonos.some(function(a){ return a.tono===elegido; })) equipo[id]=elegido;
    });
    C.setTonos(equipo);
  }
  function clave(cat,i) { return cat==="clasica" ? "globo-"+i : C.monturasCat[cat][i]; }
  function pintar(save,cat,i,c) {
    var id=clave(cat,i);
    if(!id || (c && !tonos.some(function(a){ return a.tono===c; }))) return false;
    if(c) save.tonosMontura[id]=equipo[id]=c;
    else { delete save.tonosMontura[id]; delete equipo[id]; }
    return true;
  }
  function selector(cat,i,L) {
    var actual=equipo[clave(cat,i)] || "", nombre="Original", lisos="", pares="";
    var etiquetas=[L("Común","Common"),L("Épico","Epic"),L("Legendario","Legendary"),L("Dorado","Golden")];
    function boton(c,n,rz) {
      var titulo=n+(rz==null ? "" : " · "+etiquetas[rz]);
      if (actual===c) nombre=titulo;
      var clase=c ? (rz==null ? "" : " dm-duo dm-r"+rz) : " dm-original";
      return '<button type="button" class="cl-op dm-muestra'+clase+(actual===c?' on':'')+'" data-cl="tinte" data-v="'+c+'" aria-pressed="'+(actual===c)+
        '" title="'+titulo+'" aria-label="'+titulo+'"'+(c?' style="--muestra:'+muestraColor(c)+'"':'')+'>'+(c?'':L("Original","Original"))+'</button>';
    }
    lisos=boton("",nombre);
    tonos.forEach(function(a){
      var b=boton(a.tono,L(a.n[0],a.n[1]),a.rareza);
      if(a.rareza!=null) pares+=b; else lisos+=b;
    });
    var premioColor=premios("").filter(function(a){return a.tono;});
    var proximo=premioColor.filter(function(a){return !obtenidos[a.nivel];})[0];
    var total=premioColor.length;
    var aviso=proximo ? L("Próxima combinación · Nivel ","Next pair · Level ")+proximo.nivel+" · "+L(proximo.n[0],proximo.n[1]) : L(total+" de "+total+" combinaciones del pase",total+" of "+total+" pass color pairs");
    return '<div class="cl-slot dm-paleta"><span>'+L("Color","Color")+' · <b>'+nombre+'</b></span>'+
      (pares?'<div class="cl-ops dm-pares" role="group" aria-label="'+L("Combinaciones","Color pairs")+'">'+pares+'</div>':'')+
      '<div class="cl-ops" role="group" aria-label="'+L("Colores lisos","Solid colors")+'">'+lisos+'</div><small>'+aviso+'</small></div>';
  }
  // Monturas y mascotas del pase que el jugador todavía no tiene (para mostrarlas como silueta)
  // Emotes que el jugador ya ganó en el pase
  function emotes() { return premios("").filter(function(a){ return a.cat==="emote" && obtenidos[a.nivel]; }); }
  // Estelas que el jugador ya ganó
  function estelas() { return premios("").filter(function(a){ return a.cat==="estela" && obtenidos[a.nivel]; }); }
  function pendientes() { return premios("").filter(function(a){ return !a.tono && a.cat!=="emote" && a.cat!=="estela" && !obtenidos[a.nivel]; }); }
  root.Desfile = { muestraColor:muestraColor, premios:premios, dibujo:dibujo, muestra:muestra, panel:panel, iniciar:iniciar, monturas:monturas,
    sincronizar:sincronizar, selector:selector, pintar:pintar, pendientes:pendientes, perro:perroSvg, emotes:emotes, estelas:estelas };
})(window);
