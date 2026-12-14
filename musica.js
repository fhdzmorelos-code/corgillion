// Música de fondo: una canción chiptune suave que se repite, hecha con Web Audio (sin archivos).
// Usa el AudioContext de sfx.js y tiene su propio interruptor en Ajustes.
// Forma: A (8 compases) · A' (8) · B (8, más tranquila, con flauta). Unos 62 segundos y vuelve a empezar.
(function (root) {
  "use strict";

  var BPM = 92, OCHO = 60 / BPM / 2, VOL = 0.12;
  var ACORDES = ["C", "Am", "F", "G", "C", "Em", "F", "G",
                 "C", "Am", "F", "G", "F", "G", "C", "C",
                 "F", "G", "Em", "Am", "Dm", "G", "C", "G"];
  // nota:octavos de cada compás (8 octavos por compás); "-" es silencio
  var MELODIA = [
    "G4:2 C5:2 E5:3 D5:1", "C5:2 E5:2 A5:4", "A5:2 G5:2 F5:2 E5:2", "D5:4 -:2 G4:2",
    "G4:2 C5:2 E5:3 G5:1", "B5:3 G5:1 E5:4", "F5:2 A5:2 C6:2 A5:2", "G5:6 -:2",
    "E5:2 G5:2 C6:3 B5:1", "A5:2 E5:2 C5:4", "F5:2 A5:2 G5:2 F5:2", "E5:2 D5:2 B4:4",
    "A4:2 C5:2 F5:3 E5:1", "D5:2 G5:2 B5:4", "C6:4 G5:2 E5:2", "C5:6 -:2",
    "A5:4 G5:2 F5:2", "G5:6 D5:2", "E5:4 G5:2 B5:2", "A5:6 -:2",
    "F5:3 E5:1 D5:2 F5:2", "B5:3 A5:1 G5:2 D5:2", "E5:2 G5:2 C6:4", "G5:2 F5:2 E5:2 D5:2"
  ];
  var TONOS = { C: [48, 52, 55], Am: [45, 48, 52], F: [41, 45, 48], G: [43, 47, 50], Em: [40, 43, 47], Dm: [38, 41, 45] };
  var ARPEGIO = [0, 1, 2, 3, 2, 1, 2, 1];
  var NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midi(n) { return 12 * (+n.charAt(n.length - 1) + 1) + NOTAS[n.charAt(0)]; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // cada compás queda como { paso: [nota, octavos] }
  var COMPASES = MELODIA.map(function (txt) {
    var c = {}, s = 0;
    txt.split(" ").forEach(function (t) {
      var p = t.split(":"), d = +p[1];
      if (p[0] !== "-") c[s] = [midi(p[0]), d];
      s += d;
    });
    return c;
  });

  // onda de pulso al 25 %: el sonido de las consolas viejas
  var pulso = null, ruido = null;
  function onda(c) {
    if (pulso && pulso.c === c) return pulso.w;
    var n = 24, re = new Float32Array(n), im = new Float32Array(n);
    for (var k = 1; k < n; k++) re[k] = 2 * Math.sin(Math.PI * k * 0.25) / (Math.PI * k);
    pulso = { c: c, w: c.createPeriodicWave(re, im) };
    return pulso.w;
  }
  function nota(c, dest, m, t, d, tipo, v) {
    var o = c.createOscillator(), g = c.createGain();
    if (tipo === "pulso") o.setPeriodicWave(onda(c)); else o.type = tipo;
    o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(v * 0.55, t + Math.min(0.25, d * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + d + 0.02);
  }
  function chis(c, dest, t, v) {
    if (!ruido || ruido.c !== c) {
      var b = c.createBuffer(1, Math.floor(c.sampleRate * 0.06), c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ruido = { c: c, b: b };
    }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruido.b; f.type = "highpass"; f.frequency.value = 6000;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t); s.stop(t + 0.06);
  }

  // toca el octavo número n de la canción en el tiempo t
  function paso(c, dest, voz, n, t) {
    var bar = Math.floor(n / 8) % ACORDES.length, s = n % 8, ac = TONOS[ACORDES[bar]], b = bar >= 16;
    var mel = COMPASES[bar][s];
    if (mel) nota(c, voz, mel[0], t, mel[1] * OCHO * 0.95, b ? "triangle" : "pulso", b ? 0.2 : 0.09);
    // bajo saltarín: raíz, quinta, raíz y octava
    var bajo = s === 0 || s === 4 ? ac[0] : s === 3 ? ac[0] + 7 : s === 7 ? ac[0] + 12 : 0;
    if (bajo) nota(c, dest, bajo, t, OCHO * (s === 0 || s === 4 ? 2.6 : 0.9), "triangle", 0.16);
    // arpegio por debajo de la melodía; en la parte B solo en los tiempos
    if (!b || s % 2 === 0) {
      var a = ARPEGIO[s];
      nota(c, dest, (a === 3 ? ac[0] + 12 : ac[a]) + 12, t, OCHO * 0.8, "pulso", 0.022);
    }
    if (b ? s === 2 || s === 6 : s % 2 === 1) chis(c, dest, t, 0.025);
  }

  var c = null, salida = null, voz = null, on = true, timer = null, n = 0, prox = 0;

  function montar() {
    if (salida) return true;
    c = root.SFX && SFX.contexto ? SFX.contexto() : null;
    if (!c) return false;
    salida = c.createGain();
    salida.gain.value = 0.0001;
    var filtro = c.createBiquadFilter();
    filtro.type = "lowpass"; filtro.frequency.value = 2800;
    salida.connect(filtro); filtro.connect(c.destination);
    // la melodía lleva un eco suave
    voz = c.createGain();
    var eco = c.createDelay(1), vuelta = c.createGain();
    eco.delayTime.value = OCHO * 3; vuelta.gain.value = 0.25;
    voz.connect(salida); voz.connect(eco); eco.connect(vuelta); vuelta.connect(eco); vuelta.connect(salida);
    return true;
  }
  function volumen(v, seg) {
    var t = c.currentTime;
    salida.gain.cancelScheduledValues(t);
    salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), t);
    salida.gain.exponentialRampToValueAtTime(v, t + seg);
  }
  function programar() {
    while (prox < c.currentTime + 0.35) { paso(c, salida, voz, n++, prox); prox += OCHO; }
  }
  function sonar() {
    if (!on || timer || document.hidden || !montar()) return;
    if (c.state === "suspended") c.resume();
    prox = c.currentTime + 0.1;
    volumen(VOL, 3);
    timer = setInterval(programar, 100);
    programar();
  }
  function callar() {
    if (!timer) return;
    clearInterval(timer); timer = null;
    volumen(0.0001, 0.4);
  }

  root.Musica = {
    setOn: function (v) { on = !!v; if (on) sonar(); else callar(); },
    isOn: function () { return on; },
    // para pruebas: programa la canción en otro contexto (por ejemplo, uno sin conexión)
    programarEn: function (ctx, dest, desde, cuantos) {
      for (var i = 0; i < cuantos; i++) paso(ctx, dest, dest, desde + i, i * OCHO);
    }
  };
  ["pointerdown", "keydown"].forEach(function (ev) { root.addEventListener(ev, sonar, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) callar(); else sonar(); });
})(window);
