// Siete temas originales de 32 compases. Cada frase ocupa ocho compases,
// con una segunda vuelta, un puente de dos frases cortas y una vuelta final.
(function (root) {
  "use strict";

  // Bajo y disposición de las voces del teclado. Las inversiones mantienen
  // las notas comunes cerca cuando cambia el acorde.
  var acordes = {
    C9: [36, 52, 55, 59, 62], C13: [36, 52, 58, 62, 69], Cm: [36, 51, 55, 58, 62],
    D9: [38, 54, 57, 61, 64], D13: [38, 54, 60, 64, 71], Dm: [38, 53, 57, 60, 64],
    Eb9: [39, 55, 58, 62, 65], Em: [40, 55, 59, 62, 66], E7: [40, 56, 59, 62, 65],
    Eo: [40, 55, 58, 62, 64], F9: [41, 52, 57, 60, 67], Fm: [41, 51, 56, 60, 67],
    Fsm: [42, 52, 57, 61, 68], Fs7: [42, 52, 58, 61, 67],
    G9: [43, 54, 59, 62, 69], Gm: [43, 53, 58, 62, 69], G13: [43, 53, 59, 64, 69],
    G7: [43, 53, 59, 62, 68], Am: [45, 55, 59, 60, 64], A7: [45, 55, 58, 61, 64],
    A13: [45, 55, 59, 61, 66], Bb9: [34, 53, 57, 60, 62], Bm: [35, 50, 54, 57, 61],
    B7: [35, 51, 57, 60, 66], Ab9: [44, 55, 58, 60, 63],
    E9: [40, 51, 56, 59, 66], B13: [35, 51, 57, 61, 68], Csm: [37, 52, 56, 59, 63],
    Cs7: [37, 53, 56, 59, 62]
  };

  // Melodía: posición en semicorcheas, nota y duración. Los huecos son silencios.
  // Cada tema tiene su propio patrón de bombo, síncopas, color y respuesta.
  var temas = {
    menu: {
      nombre: "La última nube", bpm: 82, swing: 0.21, voz: "vibra", replica: "flauta", tecla: "rhodes",
      rueda: "Dm G13 C9 F9 Eo A7 Dm A7 Bb9 Am Gm C13",
      golpes: [[0, 6, 9, 14], [0, 3, 7, 10]], cortes: [[0, 7, 11], [2, 6, 13]],
      canto: [
        "2A4:3 6C5:1 7E5:4 13D5:2", "1B4:2 4A4:5 12G4:1 14E4:2",
        "0G4:3 5B4:1 6D5:5 13B4:2", "2A4:6 11G4:2 14E4:1",
        "3G4:2 6Bb4:2 9D5:4", "1C#5:4 7Bb4:2 10G4:2 14E4:1",
        "0F4:2 3A4:3 8E5:2 11D5:4", "5C#5:2 9A4:3",
        "0F5:5 7D5:2 10C5:3", "3B4:2 6C5:4 13E5:2",
        "1D5:3 5A4:2 8Bb4:5", "2G4:3 7E4:2 11G4:1 14A4:2"
      ]
    },
    clasica: {
      nombre: "Domingo en la plaza", bpm: 89, swing: 0.16, voz: "guitarra", replica: "vibra", tecla: "rhodes",
      rueda: "F9 Em Am D13 Gm C13 F9 C13 Bb9 Am Dm G13",
      golpes: [[0, 7, 10], [0, 5, 8, 14]], cortes: [[0, 6, 10, 14], [0, 5, 11]],
      canto: [
        "0C5:2 3A4:3 7G4:1 8A4:4 14C5:2", "0B4:4 6G4:2 10E4:3",
        "2E4:2 6G4:2 9B4:2 12C5:3", "0A4:2 3F#4:4 11E4:3",
        "2F4:1 4A4:2 7Bb4:1 8D5:3 13A4:2", "0G4:4 6E4:2 10Bb4:3",
        "0A4:3 6G4:1 7A4:2 10C5:4", "3E5:2 6D5:3 13G4:2",
        "0D5:4 7F5:4 13D5:2", "2E5:4 9B4:3", "0A4:3 5C5:3 11F4:4", "2B4:3 8A4:3 14G4:2"
      ]
    },
    pokemon: {
      nombre: "Bici de bolsillo", bpm: 102, swing: 0.09, voz: "chip", replica: "marimba", tecla: "guitarra",
      rueda: "G9 Bm C9 D13 Em Bm C9 D13 Am Bm C9 B7",
      golpes: [[0, 6, 8, 11], [0, 3, 8, 14]], cortes: [[0, 6, 12], [0, 6, 10]],
      canto: [
        "0B4:2 2D5:2 5A5:1 6G5:3 12D5:2", "0F#5:3 6D5:2 10B4:4",
        "2G4:2 5B4:1 6C5:2 10E5:2 14G5:1", "0F#5:5 8E5:2 12D5:2",
        "0B4:2 2D5:2 5B5:1 6G5:3 12E5:2", "1D5:3 7F#5:2 10A4:3",
        "0G4:2 4E5:2 7D5:2 10C5:4", "0A4:4 8D5:2 11E5:1 14F#5:2",
        "2C5:2 5B4:1 6A4:5", "0D5:2 4F#5:5 12D5:2", "0G5:4 6E5:2 10D5:3", "2C5:2 6B4:3 12F#4:2"
      ]
    },
    deportes: {
      nombre: "Cancha de asfalto", bpm: 96, swing: 0.18, voz: "bronce", replica: "chip", tecla: "clav",
      rueda: "Fsm B13 Fsm Cs7 D9 Csm Bm Cs7 D9 E9 Fsm A13",
      golpes: [[0, 3, 6, 10, 11], [0, 2, 7, 9, 14]], cortes: [[0, 3, 9, 11], [2, 6, 10, 15]],
      canto: [
        "0F#4:2 3A4:2 6C#5:3 11E5:1 14C#5:1", "0B4:3 6G#4:2 10F#4:3",
        "2A4:2 5C#5:1 6E5:3 12C#5:1", "0B4:2 3G#4:2 10F4:4",
        "0A4:2 3D5:2 6F#5:3 12E5:2", "0C#5:3 6B4:2 11G#4:4",
        "0F#4:3 6A4:1 7B4:3 13D5:2", "2C#5:2 6G#4:3 12B4:2",
        "0F#5:5 8E5:3", "2D#5:4 10B4:4", "0C#5:3 6A4:2 12F#4:3", "3G4:2 6A4:2 11C#5:3"
      ]
    },
    geografia: {
      nombre: "Viento en el mapa", bpm: 91, swing: 0.11, voz: "marimba", replica: "flauta", tecla: "guitarra",
      rueda: "D9 Em Fsm A13 Bm Em G9 A13 G9 Fsm Em A13",
      golpes: [[0, 6, 10], [0, 7, 12]], cortes: [[0, 3, 6, 10, 13], [0, 4, 7, 11, 14]],
      canto: [
        "0F#4:2 3A4:2 6E5:3 10D5:2 13A4:2", "0B4:4 7G4:2 11B4:2 14D5:1",
        "0C#5:2 3A4:2 6F#4:3 13A4:2", "0B4:3 7C#5:2 10E5:4",
        "0D5:2 3F#5:2 6A5:3 12D5:2", "0E5:3 6B4:3 10G4:2 13F#4:1",
        "0G4:3 6B4:2 9D5:2 12A4:2", "3G4:2 7E4:3 14A4:2",
        "0B4:6 10D5:4", "2C#5:3 7A4:4", "0G4:4 6B4:4 12F#4:2", "1E4:4 7G4:2 10A4:4"
      ]
    },
    cine: {
      nombre: "Función de medianoche", bpm: 76, swing: 0.19, voz: "flauta", replica: "vibra", tecla: "rhodes",
      rueda: "Cm Fm Bb9 G7 Cm Ab9 Dm G7 Eb9 Fm Ab9 G7",
      golpes: [[0, 7, 10], [0, 6, 11]], cortes: [[0, 10], [0, 7, 14]],
      canto: [
        "2G4:5 9Bb4:2 12D5:3", "0C5:7 11G4:4", "2F4:2 6A4:3 11D5:4", "1B4:6 10Ab4:2 13G4:3",
        "0Eb5:6 9D5:3 14Bb4:2", "2C5:7 12G4:2", "0A4:3 6F4:3 10E4:5", "2D4:3 8B3:5",
        "0G5:5 9F5:4", "2Eb5:3 7C5:7", "2Bb4:4 9C5:4", "0B4:5 10G4:4"
      ]
    },
    historia: {
      nombre: "Reloj de latón", bpm: 79, swing: 0.13, voz: "laud", replica: "flauta", tecla: "vibra",
      rueda: "Am Em F9 E7 Am Dm F9 E7 C9 G9 Dm E7",
      golpes: [[0, 6, 11], [0, 8, 14]], cortes: [[0, 7, 12], [2, 8, 14]],
      canto: [
        "0A4:3 5B4:1 6C5:3 10E5:4", "2D5:2 6B4:3 11G4:4", "0A4:2 3C5:2 6E5:3 12G5:2", "0F5:3 6E5:3 10B4:5",
        "1C5:2 4B4:2 7A4:4 13E4:2", "0F4:4 7A4:2 10D5:4", "2C5:4 9G4:2 12A4:3", "0G#4:4 6B4:3 12E4:3",
        "0E5:6 10D5:3", "1B4:4 8G4:4", "2F4:3 6A4:2 10C5:4", "0B4:3 6G#4:2 10E4:5"
      ]
    }
  };

  var escala = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  Object.keys(temas).forEach(function (id) {
    var pieza = temas[id];
    pieza.rueda = pieza.rueda.split(" ").map(function (x) { return acordes[x]; });
    pieza.canto = pieza.canto.map(function (linea) {
      var notas = {};
      linea.split(" ").forEach(function (n) {
        var p = /^(\d+)([A-G])([b#]?)(\d):(\d+)$/.exec(n);
        notas[p[1]] = [12 * (+p[4] + 1) + escala[p[2]] + (p[3] === "#" ? 1 : p[3] ? -1 : 0), +p[5]];
      });
      return notas;
    });
  });

  // Ataque, caída, cola, armónicos y desviación de la segunda cuerda en cents.
  var timbres = {
    bajo:     [0.008, 0.52, 0.09, [1, .52, .22, .09, .05], 0],
    rhodes:   [0.012, 0.63, 0.35, [1, .23, .105, .025, .02], 5],
    guitarra: [0.005, 0.38, 0.16, [1, .52, .14, .28, .09, .09, .06], 3],
    laud:     [0.004, 0.23, 0.23, [1, .62, .42, .17, .23, .05, .11, .08], 9],
    clav:     [0.006, 0.15, 0.09, [1, .66, .34, .1, .06, .14], 0],
    vibra:    [0.009, 0.68, 0.52, [1, .06, .015, .11], 5],
    marimba:  [0.004, 0.25, 0.21, [1, .06, .05, .28, 0, 0, 0, 0, .045], 0],
    chip:     [0.006, 0.26, 0.10, [1, .57, .10, -.18, -.21, -.10, .09, .14, .07, -.03, -.1], 0],
    bronce:   [0.028, 0.56, 0.13, [1, .7, .42, .24, .12, .06, .04], 7],
    flauta:   [0.055, 1.05, 0.26, [1, .19, .1, .025, .014], 6],
    cuerdas:  [0.22, 1.60, 0.49, [1, .42, .19, .15, .11, .07, .04], 10]
  };
  var tau = Math.PI * 2;
  // Un solo juego de muestras por contexto, generado localmente. El ruido es
  // reproducible para que la sala y los tambores tengan el mismo carácter en cada vuelta.
  function instrumentos(c) {
    var banco = {}, semilla = 1931, sr = c.sampleRate;
    function azar() {
      semilla = (semilla * 16807) % 2147483647;
      return semilla / 1073741824 - 1;
    }
    function muestra(nombre, segundos, fn) {
      var b = c.createBuffer(1, Math.ceil(sr * segundos), sr), a = b.getChannelData(0);
      var grave = 0, anterior = 0;
      for (var i = 0; i < a.length; i++) {
        var t = i / sr, r = azar();
        grave += Math.min(1, 12500 / sr) * (r - grave);
        a[i] = fn(t, grave, r - anterior) * Math.min(1, t * 1800, (segundos - t) * 140);
        anterior = r;
      }
      banco[nombre] = b;
    }
    muestra("bombo", .39, function (t, n) {
      var x = tau * (53 * t + 2.7 * (1 - Math.exp(-49 * t)));
      return (.86 * Math.sin(x) + .21 * Math.sin(2 * x)) * Math.exp(-11 * t) + n * .68 * Math.exp(-190 * t);
    });
    muestra("caja", .24, function (t, n, agudo) {
      var cuerpo = .59 * Math.sin(tau * (182 * t + .68 * (1 - Math.exp(-65 * t)))) + .21 * Math.sin(tau * 336 * t);
      var bordon = n * 1.44 + .10 * agudo;
      return cuerpo * Math.exp(-31 * t) + bordon * (Math.exp(-20 * t) + .48 * Math.exp(-120 * Math.abs(t - .014)));
    });
    muestra("aro", .12, function (t, n) {
      return (.55 * Math.sin(tau * 472 * t) + .32 * Math.sin(tau * 1214 * t) + n) * Math.exp(-52 * t);
    });
    muestra("charles", .09, function (t, n, a) { return a * Math.exp(-56 * t); });
    muestra("abierto", .34, function (t, n, a) { return (a * .76 + n * .18) * Math.exp(-14 * t); });
    muestra("conga", .29, function (t, n) {
      return .7 * Math.sin(tau * (174 * t + .88 * (1 - Math.exp(-56 * t)))) * Math.exp(-19 * t) + n * Math.exp(-88 * t);
    });
    Object.keys(timbres).forEach(function (k) {
      var a = timbres[k][3];
      banco[k] = c.createPeriodicWave(new Float32Array(a.length + 1), new Float32Array([0].concat(a)));
    });
    var sala = c.createBuffer(2, Math.round(sr * .94), sr);
    for (var ch = 0; ch < 2; ch++) {
      var d = sala.getChannelData(ch), low = 0;
      for (var i = 0; i < d.length; i++) {
        low += .22 * (azar() - low);
        d[i] = i < .016 * sr ? 0 : low * Math.exp(-6.8 * i / sr);
      }
    }
    banco.sala = sala;
    return banco;
  }

  function mezcla(c, destino, id, banco) {
    var tema = temas[id], paso = 15 / tema.bpm, out = c.createGain(), tono = c.createBiquadFilter();
    tono.type = "lowpass"; tono.frequency.value = id === "menu" ? 7350 : 7300; tono.Q.value = -.9;
    tono.connect(out); out.connect(destino);
    function canal(pan, volumen, bus) {
      var g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      g.gain.value = volumen;
      if (p) { p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
      return g;
    }
    var sala = c.createConvolver(), eco = c.createDelay(1), filtro = c.createBiquadFilter();
    sala.buffer = banco.sala;
    sala.connect(canal(0, id === "cine" ? .34 : .22, tono));
    var mel = canal(.08, 1, tono), izq = canal(-.28, 1, tono), der = canal(.31, 1, tono);
    mel.connect(sala); der.connect(sala); izq.connect(sala);
    eco.delayTime.value = paso * 3;
    filtro.frequency.value = 2050;
    mel.connect(eco); eco.connect(filtro); filtro.connect(canal(-.42, .19, tono));
    filtro.connect(canal(0, .23, eco));
    return { c: c, id: id, tema: tema, banco: banco, paso: paso, out: out, eco: eco, centro: tono,
      izq: izq, der: der, mel: mel, platos: canal(.24, 1, tono) };
  }

  function golpe(m, tipo, t, vol, rate) {
    var s = m.c.createBufferSource(), g = m.c.createGain();
    s.buffer = m.banco[tipo]; s.playbackRate.value = rate || 1; g.gain.value = vol;
    s.connect(g); g.connect(tipo === "charles" || tipo === "abierto" ? m.platos : m.centro);
    s.start(t);
  }

  function nota(m, bus, tipo, midi, t, largo, vol) {
    var c = m.c, cfg = timbres[tipo], f = 440 * Math.pow(2, (midi - 69) / 12);
    var ataque = Math.min(largo * .45, cfg[0]), fin = t + largo + cfg[2], g = c.createGain();
    var nivel = vol * (cfg[4] ? .58 : 1), cola = nivel * Math.exp(-largo / cfg[1]);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(nivel, t + ataque);
    g.gain.exponentialRampToValueAtTime(Math.max(.00002, cola), t + largo);
    g.gain.exponentialRampToValueAtTime(.00001, fin);
    g.connect(bus);
    function osc(cent) {
      var o = c.createOscillator();
      o.setPeriodicWave(m.banco[tipo]); o.frequency.value = f;
      var caida = tipo === "bajo" ? 32 : tipo === "bronce" || tipo === "flauta" ? -29 : 4;
      o.detune.setValueAtTime(cent + caida, t);
      o.detune.linearRampToValueAtTime(cent, t + .047);
      if (m.id === "menu" && tipo !== "bajo") {
        // Pequeña fluctuación de cinta, compartida por las voces del acorde.
        for (var a = t + .1; a < fin; a += .085) {
          o.detune.linearRampToValueAtTime(cent + 5 * Math.sin(4.9 * a) + 1.7 * Math.sin(31 * a), a);
        }
      } else o.detune.linearRampToValueAtTime(-cent * .5, fin);
      o.connect(g); o.start(t); o.stop(fin);
    }
    osc(cfg[4]);
    if (cfg[4]) osc(-cfg[4]);
    // El martillo suena al principio y se apaga antes que el cuerpo.
    if (tipo === "rhodes" || tipo === "vibra" || tipo === "marimba") {
      var martillo = c.createOscillator(), brillo = c.createGain();
      martillo.frequency.value = f * (tipo === "rhodes" ? 3.015 : 4.025);
      brillo.gain.setValueAtTime(0, t);
      brillo.gain.linearRampToValueAtTime(vol * .31, t + .004);
      brillo.gain.exponentialRampToValueAtTime(.00001, t + .19);
      martillo.connect(brillo); brillo.connect(bus); martillo.start(t); martillo.stop(t + .2);
    }
  }

  // El bajo del menú responde al vibráfono en los silencios de cada frase.
  // Paso, nota MIDI, duración.
  var linea = [
    [[0,38,5],[6,45,1.5],[9,48,2],[12,45,1.4],[14,44,1.6]],
    [[0,43,4],[5,38,1.7],[8,41,2.6],[13,35,2]],
    [[0,36,6],[7,43,1.8],[10,47,2.6],[14,43,1.4]],
    [[0,41,4.8],[6,48,2.2],[11,45,1.5],[14,41,1.8]],
    [[0,40,4],[6,46,1.5],[9,50,3.5],[14,46,1.7]],
    [[0,45,3],[5,40,1.5],[8,43,1.7],[11,40,2],[15,37,.9]],
    [[0,38,6.3],[7,45,1.5],[10,48,1.7],[13,50,2.5]],
    [[0,45,4],[6,40,2],[9,37,2.5]]
  ];
  function frase(bar) {
    if (bar >= 16 && bar < 24) return 8 + bar % 4;
    return bar % 8;
  }
  function tocar(m, n, t) {
    var pieza = m.tema, id = m.id, bar = Math.floor(n / 16) % 32, s = n % 16;
    var parte = Math.floor(bar / 8), i = frase(bar), ac = pieza.rueda[i], u = m.paso;
    var impar = bar % 2, cierre = bar % 8 === 7, puente = parte === 2;
    var aire = (puente && bar < 20) || (id === "cine" && bar < 2);
    var fuerza = id === "deportes" ? 1.13 : id === "historia" || id === "cine" ? .77 : 1;
    // Swing de semicorchea. El bajo cae un poco por delante de la caja.
    t += (s % 2 ? pieza.swing * u : 0);
    var hueco = cierre && s >= 12;
    if (!hueco && (!aire || s === 0 || s === 10) && pieza.golpes[impar].indexOf(s) >= 0) {
      golpe(m, "bombo", t, fuerza * (s === 0 ? .34 : .25), id === "deportes" ? 1.08 : 1);
    }
    if (!hueco && (s === 4 || s === 12) && (!aire || s === 12)) {
      var aro = aire || id === "historia" || (id === "geografia" && s === 4);
      golpe(m, aro ? "aro" : "caja", t + .019, fuerza * (aro ? .15 : id === "menu" ? .178 : .206), impar ? 1.015 : .97);
      if (id === "deportes") golpe(m, "aro", t + .029, .075, 1.27);
    }
    if (s === 15 && bar % 4 === 1) golpe(m, "caja", t, .058, 1.09);
    if (cierre && bar !== 31 && (s === 12 || s === 14 || s === 15)) {
      golpe(m, "caja", t + .011, (s === 12 ? .145 : .055) * fuerza, 1 + (s - 12) * .052);
    }
    if (!hueco && s % 2 === 0 && (!aire || s % 4 === 2)) {
      var abrir = (s === 14 && impar) || (bar % 8 === 4 && s === 0);
      golpe(m, abrir ? "abierto" : "charles", t + (s % 4 ? .016 : .003),
        fuerza * (id === "menu" ? 1.35 : 1) * (abrir ? .057 : s % 4 ? .072 : .043), .94 + ((bar * 5 + s * 3) % 7) * .025);
    } else if (!aire && !hueco && (s === 7 || (s === 11 && impar))) {
      golpe(m, "charles", t, .027, 1.12);
    }
    if ((id === "geografia" || id === "historia") && (s === 3 || s === 10 || (impar && s === 13))) {
      golpe(m, "conga", t + .012, s === 10 ? .109 : .064, s === 3 ? .91 : 1.26);
    }
    var patron = pieza.golpes[impar], raiz = ac[0], quinta = raiz + (ac === acordes.Eo ? 6 : 7);
    if (id === "menu" && !puente) {
      linea[i].forEach(function (b) {
        if (s === b[0]) nota(m, m.centro, "bajo", b[1], t + .007, u * b[2], s === 0 ? .185 : b[2] < 2 ? .119 : .147);
      });
      if (impar && s === 7) golpe(m, "aro", t, .045, .78);
      if (s === 3 && bar % 4 === 2) golpe(m, "caja", t, .047, .87);
    } else {
      if (s === 0) nota(m, m.centro, "bajo", raiz, t + .006, u * (aire ? 8 : 4.6), .205);
      if (!aire && s === patron[1]) nota(m, m.centro, "bajo", impar ? raiz + 12 : quinta, t, u * 1.52, .145);
      if (s === 9 + impar && !aire) nota(m, m.centro, "bajo", impar ? quinta : raiz, t, u * 2.65, .166);
      if (s === 14 && !hueco && (impar || parte === 1)) {
        var destino = pieza.rueda[frase((bar + 1) % 32)][0];
        nota(m, m.centro, "bajo", destino + (raiz > destino ? 1 : -1), t, u * 1.75, .115);
      }
    }

    var cortes = pieza.cortes[impar], pos = cortes.indexOf(s);
    if (aire ? s === 0 : pos >= 0 && !hueco) {
      var dur = aire ? 10 : pos === 0 ? 4.7 : pos === 1 ? 1.85 : 2.8;
      var v = (pos <= 0 ? .053 : .036) * (id === "deportes" ? 1.27 : 1);
      for (var j = 1; j <= 4; j++) {
        if (pos > 0 && j === 1) continue;
        nota(m, j % 2 ? m.izq : m.der, pieza.tecla, ac[j], t + .009 * j, dur * u, v * (j === 4 ? .84 : 1));
      }
    }
    if (s === 0 && (id === "cine" || puente || (parte === 3 && !impar))) {
      nota(m, m.der, "cuerdas", ac[2], t, u * 13, .028);
      nota(m, m.izq, "cuerdas", ac[4], t, u * 13.5, .023);
    }
    // En la segunda vuelta las dos voces se contestan. En el puente se
    // retira la batería y el último estribillo deja huecos para el contracanto.
    var mel = pieza.canto[i][s], contestar = parte === 1 && impar || (puente && bar < 20);
    if (mel && !(parte === 3 && impar && s >= 8)) {
      var voz = contestar ? pieza.replica : pieza.voz;
      var nivel = voz === "bronce" ? .134 : voz === "chip" ? .093 : voz === "flauta" ? .085 : .109;
      nota(m, m.mel, voz, mel[0], t + .014, u * mel[1] * .91, nivel * (mel[1] === 1 ? .72 : 1));
    }
    if ((parte === 3 && impar || bar === 15 || bar === 23) && (s === 9 || s === 12 || s === 14)) {
      nota(m, m.izq, pieza.replica, ac[s === 9 ? 4 : s === 12 ? 3 : 2] + 12, t, u * 1.62, .066);
    }
    if ((id === "pokemon" || id === "historia") && !aire && !hueco && s % 4 === 2) {
      nota(m, m.der, id === "pokemon" ? "chip" : "laud", ac[[2, 4, 3, 1][(s - 2) / 4]], t, u * 1.45, .035);
    }
  }

  var activo = true, actual = "menu", ctx, banco, pista, reloj, siguiente, paso;
  var posiciones = {}, master, nivel = 1;
  // Una sola salida de música, separada de SFX. No reinicia la frase al deslizar.
  function setVolume(porcentaje) {
    nivel = Math.max(0, Math.min(100, porcentaje)) / 100;
    if (master) {
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(nivel, t + .035);
    }
  }
  function programar() {
    var ahora = ctx.currentTime;
    // Si se congeló la pestaña, saltar el tiempo perdido sin lanzar notas atrasadas.
    if (siguiente < ahora - .08) siguiente = ahora + .02;
    while (siguiente < ahora + .23) {
      tocar(pista, paso, siguiente);
      paso = (paso + 1) % 512;
      siguiente += pista.paso;
    }
  }
  function apagar(seg) {
    if (!pista) return;
    clearInterval(reloj);
    var anterior = pista, t = ctx.currentTime, g = anterior.out.gain;
    posiciones[anterior.id] = (Math.floor((paso + 7) / 16) * 16) % 512;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + seg);
    setTimeout(function () { anterior.eco.disconnect(); anterior.out.disconnect(); }, seg * 1000 + 80);
    pista = null;
  }
  function sonar() {
    if (!activo || document.hidden) return;
    ctx = root.SFX && root.SFX.contexto();
    if (!ctx) return;
    if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume();
    if (pista) return;
    if (!banco) banco = instrumentos(ctx);
    if (!master) {
      master = ctx.createGain();
      master.gain.value = nivel;
      master.connect(ctx.destination);
    }
    pista = mezcla(ctx, master, actual, banco);
    paso = posiciones[actual] || 0;
    siguiente = ctx.currentTime + .045;
    pista.out.gain.setValueAtTime(0, ctx.currentTime);
    pista.out.gain.linearRampToValueAtTime(actual === "menu" ? .205 : .146, siguiente + .52);
    programar();
    reloj = setInterval(programar, 72);
  }
  root.Musica = {
    temas: temas,
    setVolume: setVolume,
    tema: function () { return actual; },
    cambiar: function (id) {
      if (!Object.prototype.hasOwnProperty.call(temas, id)) id = "menu";
      if (actual === id) return;
      apagar(.38);
      actual = id;
      sonar();
    },
    setOn: function (v) { activo = !!v; if (activo) sonar(); else apagar(.09); },
    isOn: function () { return activo; },
    // La prueba sin conexión usa el mismo arreglo y mezcla. Unidad: corcheas.
    programarEn: function (c, dest, desde, cuantos, id) {
      var m = mezcla(c, dest, id || actual, instrumentos(c));
      for (var i = 0; i < cuantos * 2; i++) tocar(m, desde * 2 + i, i * m.paso);
    }
  };
  ["pointerdown", "keydown"].forEach(function (ev) { root.addEventListener(ev, sonar, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) apagar(.1); else sonar(); });
})(window);
