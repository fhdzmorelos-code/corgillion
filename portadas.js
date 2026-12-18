// Paisajes estáticos del Reto diario. Se pintan al entrar, al girar y al redimensionar.
(function (root) {
  "use strict";
  var brillo = '<path fill="#ffe381" d="M2 0h1v2h2v1H3v2H2V3H0V2h2zM21 19h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>';
  var formas = {
    clasico: '<path fill="#221936" d="M2 8h2V6h3V4h4V2h5v2h4v2h2v12h-3v2h-4v2H8v-2H5v-2H2z"/>' +
      '<path fill="#fff0a0" d="M4 8h3V6h4V5h4V4h1v2h4v2h-4v2h-5v1H8V10H4z"/>' +
      '<path fill="#ffbd36" d="M4 10h4v1h3v1h1v8H9v-2H6v-2H4z"/>' +
      '<path fill="#f07828" d="M12 11h4V9h4v8h-3v1h-3v2h-2z"/>' +
      '<path fill="#542438" d="M10 7h4v2h-4zM5 11h2v2H5zM9 16h2v2H9zM14 12h2v2h-2zM17 11h2v2h-2zM14 16h2v2h-2zM17 15h2v2h-2z"/>',
    sinfinal: '<path fill="none" stroke="#161839" stroke-width="7" d="M12 12C9 8 8 7 6 7C0 7 0 17 6 17C10 17 14 7 18 7C24 7 24 17 18 17C16 17 15 16 12 12Z"/>' +
      '<path fill="none" stroke="#3886fb" stroke-width="4" d="M12 12C9 8 8 7 6 7C0 7 0 17 6 17C10 17 14 7 18 7C24 7 24 17 18 17C16 17 15 16 12 12Z"/>' +
      '<path fill="none" stroke="#70efff" stroke-width="2" d="M1.5 12Q2 4 8 7L15 15Q20 19 22 13M4 16Q7 18 11 12L15 8Q19 4 22 10"/>' +
      '<path fill="#fff" d="M4 6h3v1H4zM17 6h3v1h-3zM10 12h2v2h-2z"/>',
    contra: '<path fill="#221936" d="M4 1h16v5h-2v3l-3 3 3 3v3h2v5H4v-5h2v-3l3-3-3-3V6H4z"/>' +
      '<path fill="#ffe8cf" d="M8 6h8v3l-3 3 3 3v3H8v-3l3-3-3-3z"/>' +
      '<path fill="#ff932a" d="M9 8h6l-3 3zM12 12h1v2h-1zM8 18l4-3 4 3z"/>' +
      '<path fill="#e43955" d="M5 2h14v3H5zM5 19h14v3H5z"/><path fill="#ff9482" d="M5 2h14v1H5zM5 19h14v1H5z"/><path fill="#fff" d="M6 2h3v1H6zM6 19h3v1H6z"/>'
  };
  function icono(m) {
    return '<svg width="60" height="60" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges">' +
      '<g transform="translate(1.5 1.5) scale(.875)">' + formas[m] + '</g>' + brillo + '</svg>';
  }
  // Cenit, horizonte, sol, nubes y planos de fondo.
  var colores = {
    clasica: ["#246fde","#61c9fa","#ffe294","#ffefab","#fffde6","#bddeff","#889ad5","#487dcc"],
    pokemon: ["#7656c6","#fa8c82","#ffbf81","#fff4a4","#ffe8bc","#ee99a7","#b768a3","#79548d","#483e72","#823f6a","#f78956","#ffcc97"],
    deportes: ["#373890","#8a78dc","#ffad85","#ffeda4","#ffc9bd","#e699b4","#914172","#584681"],
    geografia: ["#106893","#59cbc8","#ffeca4","#fff1ca","#e0ffff","#97d8df","#688bbb","#456298"],
    cine: ["#101236","#4b308b","#ed6784","#ffdea0","#9d76db","#7053b3","#593a91","#472c77"],
    historia: ["#de604d","#ffb657","#ffde8b","#fff6bf","#fff0bb","#f6ad66","#e58955","#b85343"]
  };
  function pintar(canvas, cat) {
    var p = colores[cat], seed = 4, state = seed + 137;
    var zoom = canvas.clientWidth > 800 ? 3 : 2;
    var w = canvas.width = Math.round(canvas.clientWidth / zoom);
    var h = canvas.height = Math.round(canvas.clientHeight / zoom);
    var c = canvas.getContext("2d"), movil = w < h * 1.8;
    if (!c || !p || !w || !h) return;
    function rand() { state = state * 16807 % 2147483647; return state / 2147483647; }
    function r(x,y,a,b,color) {
      c.fillStyle = color;
      c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b));
    }
    function disco(x,y,size,col) {
      for (var j = -size; j <= size; j++) {
        var a = Math.floor(Math.sqrt(size * size - j * j));
        r(x-a,y+j,2*a+1,1,col);
      }
    }
    function nube(x,y,n) {
      for (var j = 0; j < 2; j++) {
        var col = p[5-j], yy = y-j*2;
        r(x-n*2,yy,n*4,2,col); r(x-n*1.6,yy-2,n*3,3,col);
        r(x-n,yy-4,n*2,4,col); r(x-n*.6,yy-6,n,4,col);
        if (n > 10) { r(x-n*.35,yy-9,n*.55,4,col); r(x+n*.67,yy-5,n*.5,3,col); }
      }
      r(x+2*n+2,y,n*.5,1,p[4]);
    }
    function cerro(base,altura,escala,col,fase) {
      var ruido = 0;
      for (var x = 0; x < w; x++) {
        ruido = ruido*.87 + rand() - .5;
        var y = base + Math.sin(x/escala+fase)*altura + Math.sin(x*.17+fase)*altura*.25 + ruido*2;
        r(x,y,1,h,col);
      }
    }
    function pino(x,y,n,col) {
      r(x,y-n,1,n,col);
      for (var j = 0; j < 3; j++) for (var k = 0; k < 5; k++) {
        var a = (k+j)*n/32;
        r(x-a,y-n+(j*3+k)*n/14,1+2*Math.floor(a),n/12,col);
      }
    }
    function pico(x,y,alto,nieve) {
      for (var j = 0; j < alto; j++) {
        var a = Math.floor(j*(nieve ? .94 : 1.26));
        var sombra = Math.floor(j*.34);
        r(x-a,y+j,2*a+1,1,nieve ? "#5b86a2" : "#ed9650");
        r(x+sombra,y+j,a-sombra+1,1,nieve ? "#335674" : "#9f473b");
        if (nieve && j < alto*.24) {
          r(x-a,y+j,a+sombra,1,"#e0faff"); r(x+sombra,y+j,a-sombra+1,1,"#a4d3e4");
        }
        if (!nieve && j%4 === 0) r(x-a,y+j,a*2,1,"#ce7248");
      }
    }

    var i, x, y, g = c.createLinearGradient(0,0,0,h*.85);
    g.addColorStop(0,p[0]); g.addColorStop(.56,p[1]); g.addColorStop(1,p[2]); r(0,0,w,h,g);
    for (i = 0; i < w*h/196; i++) {
      x = rand()*w; y = rand()*h*.53;
      c.globalAlpha = rand()*.7+.22; r(x,y,1,1,"#fffbdf");
      if (rand() > .93) { r(x-1,y,3,1,"#fffccb"); r(x,y-1,1,3,"#fffccb"); }
    }
    c.globalAlpha = 1;
    var radio = Math.max(6, Math.round(Math.min(w*.1,h*.14)));
    var sx = Math.floor(w * (movil ? .845 : .665)), sy = Math.floor(h * .32);
    for (i = 3; i > 0; i--) { c.globalAlpha = .055; disco(sx,sy,radio+i*3,p[3]); }
    c.globalAlpha = 1;
    disco(sx,sy,radio,p[3]);
    if (cat === "cine") disco(sx+3,sy-3,radio-1,p[1]);
    for (i = 0; i < Math.max(2,w/60); i++) nube((i+rand()*.6)*64,rand()*.23*h+h*.32,6+rand()*9);
    cerro(h*.63,h*.098,21,p[6],seed);
    cerro(h*.716,h*.068,15,p[7],seed+2);
    if (cat === "clasica") {
      // Mar de nubes y otros globos a lo lejos.
      for (i = 0; i < w; i += 14) nube(i,h*(.78+rand()*.22),10+rand()*13);
      for (i = 0; i < 3; i++) {
        x = Math.floor(w*[.47,.58,.94][i]); y = h*[.45,.62,.25][i];
        disco(x,y,4,["#ffa65b","#ef6580","#a476e6"][i]);
        r(x-1,y-4,3,9,"#ffec98"); r(x-1,y+6,3,2,"#794660");
      }
    } else if (cat === "pokemon") {
      // Atardecer del lago y ciclovía de la propuesta B.
      r(0,h*.755,w,h,p[7]);
      for (i = 0; i < w*.57; i++) {
        x = rand()*w;
        r(x,h*(.77+rand()*.15),rand()*11,1,Math.abs(x-sx)<rand()*radio*1.8 ? p[3] : p[6]);
      }
      for (i = 0; i < w/4; i++) {
        x = rand()*w;
        var borde = Math.abs(x/w-.5)*2;
        if (rand() < borde*borde) pino(x,h*.92,(rand()*.31+.1)*h*borde,p[8]);
      }
      cerro(h*.91,h*.024,9,p[9],2);
      r(0,h*.93,w,h*.07,p[10]); r(0,h*.955,w,Math.max(1,h*.026),p[11]);
      for (i = 0; i < w*.2; i++) r(rand()*w,h*(.915+rand()*.08),rand()*4,1,rand()>.5 ? p[11] : p[9]);
    } else if (cat === "geografia") {
      for (i = 0; i < 6; i++) pico(w*(.09+.18*i),h*(.44+rand()*.21),h*.62,true);
      cerro(h*.82,h*.08,16,"#20546b",4);
      r(0,h*.84,w,h*.17,"#328eaa");
      for (i = 0; i < w/3; i++) r(rand()*w,h*(.85+rand()*.15),rand()*8,1,"#62c2c6");
      for (i = 0; i < w/8; i++) pino(rand()*w,h,h*(.05+rand()*.12),"#183954");
    } else if (cat === "deportes") {
      // Reflectores, público, césped y pista de atletismo.
      for (i = 0; i < 4; i++) {
        x = w*(.12+i*.27);
        r(x-1,h*.32,3,h*.4,"#353765"); r(x-10,h*.29,21,10,"#303963");
        for (var j = 0; j < 10; j++) r(x-9+j%5*4,h*.29+1+Math.floor(j/5)*4,3,3,"#fff9bc");
      }
      r(0,h*.59,w,h*.18,"#313163"); r(0,h*.59,w,2,"#cddaff");
      for (i = 0; i < w*1.8; i++) r(rand()*w,h*(.62+rand()*.14),2,1,["#cdaaf3","#ffa383","#fadb77","#45bdde"][i%4]);
      r(0,h*.77,w,h*.12,"#369888"); r(0,h*.8,w,1,"#f4f7da");
      r(0,h*.89,w,h*.12,"#c45b52");
      for (i = 0; i < 3; i++) r(0,h*(.89+.05*i),w,1,"#ffdfc5");
    } else if (cat === "cine") {
      // Avenida nocturna con marquesinas de neón.
      for (x = 0; x < w; x += 9) {
        y = h*(.43+rand()*.28);
        r(x,y,8,h,"#272050"); r(x,y,8,1,"#f088bf");
        if (rand()>.6) r(x+2,y-6,1,6,"#29184b");
        for (i = 0; i < 3; i++) for (var k = y+3; k < h*.84; k += 4) {
          if (rand()>.46) r(x+1+i*2,k,1,2,rand()>.45 ? "#ffa87c" : "#69cef1");
        }
      }
      for (x = 5; x < w; x += 65) {
        r(x,h*.61,32,h*.3,"#251434"); r(x-1,h*.63,34,9,"#ff6ba6");
        r(x+1,h*.63+2,30,5,"#fff2bb");
        for (i=0; i<4; i++) r(x+3+i*7,h*.75,4,h*.09,"#9054a0");
      }
      r(0,h*.86,w,h*.15,"#271d46"); r(0,h*.86,w,2,"#f96ea1");
      for (x = 0; x < w; x += 20) r(x,h*.96,10,1,"#ffce86");
    } else if (cat === "historia") {
      pico(w*.88,h*.51,h*.38,false); pico(w*.55,h*.37,h*.51,false);
      cerro(h*.82,h*.035,19,"#d77645",3);
      cerro(h*.87,h*.035,22,"#934138",6);
      r(0,h*.93,w,h*.07,"#e6a067");
      for (i=0; i<w/4; i++) r(rand()*w,h*(.93+rand()*.07),rand()*5,1,"#b36547");
    }
  }
  root.Portadas = { pintar: pintar, icono: icono };
})(window);
