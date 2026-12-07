// Cada fila tiene la consigna en español, el año y la consigna en inglés.
CC.add("historia", { name: "Historia", color: "#f2b77a", desc: "Adivina el año de cada evento. Cuanto más cerca quedes, más puntos ganas.", anios: true, local: true, guardado: "historiaAnio" }, [
  ["¿En qué año se selló la Carta Magna en Runnymede?", "1215", "In what year was Magna Carta sealed at Runnymede?"],
  ["¿En qué año cayó Constantinopla en manos del Imperio otomano?", "1453", "In what year did Constantinople fall to the Ottoman Empire?"],
  ["¿En qué año llegó a tierra en América el primer viaje de Cristóbal Colón?", "1492", "In what year did Christopher Columbus's first voyage make landfall in the Americas?"],
  ["¿En qué año cayó México-Tenochtitlan durante la conquista española?", "1521", "In what year did Mexico-Tenochtitlan fall during the Spanish conquest?"],
  ["¿En qué año comenzó la batalla de Sekigahara en Japón?", "1600", "In what year did the Battle of Sekigahara begin in Japan?"],
  ["¿En qué año se aprobó la Declaración de Independencia de Estados Unidos?", "1776", "In what year was the United States Declaration of Independence adopted?"],
  ["Durante la Revolución francesa, ¿en qué año ocurrió la toma de la Bastilla?", "1789", "In what year was the Bastille stormed during the French Revolution?"],
  ["¿En qué año proclamó Haití su independencia de Francia?", "1804", "In what year did Haiti declare independence from France?"],
  ["¿En qué año dio Miguel Hidalgo el Grito de Dolores?", "1810", "In what year did Miguel Hidalgo give the Cry of Dolores?"],
  ["¿En qué año se libró la batalla de Waterloo?", "1815", "In what year was the Battle of Waterloo fought?"],
  ["¿En qué año entró el Ejército Trigarante a la Ciudad de México?", "1821", "In what year did the Army of the Three Guarantees enter Mexico City?"],
  ["¿En qué año derrotó el ejército de Ignacio Zaragoza a las tropas francesas en la Batalla de Puebla?", "1862", "In what year did Ignacio Zaragoza's army defeat French troops at the Battle of Puebla?"],
  ["¿En qué año abrieron al público los primeros Juegos Olímpicos modernos, en Atenas?", "1896", "In what year did the first modern Olympic Games open in Athens?"],
  ["¿En qué año realizaron los hermanos Wright su primer vuelo motorizado?", "1903", "In what year did the Wright brothers make their first powered flight?"],
  ["¿En qué año comenzó el levantamiento convocado por el Plan de San Luis para iniciar la Revolución mexicana?", "1910", "In what year did the uprising called for by the Plan of San Luis begin the Mexican Revolution?"],
  ["¿En qué año se promulgó la Constitución mexicana en Querétaro, durante el gobierno de Venustiano Carranza?", "1917", "In what year was the Mexican Constitution promulgated in Querétaro under Venustiano Carranza?"],
  ["¿En qué año entró en vigor el armisticio que puso fin a los combates en el frente occidental de la Primera Guerra Mundial?", "1918", "In what year did the armistice end fighting on the Western Front in World War I?"],
  ["¿En qué año comenzó el desembarco aliado de Normandía, conocido como el Día D?", "1944", "In what year did the Allied D-Day landings in Normandy begin?"],
  ["¿En qué año entró en vigor la Carta de las Naciones Unidas?", "1945", "In what year did the United Nations Charter enter into force?"],
  ["¿En qué año adoptó la ONU la Declaración Universal de los Derechos Humanos?", "1948", "In what year did the UN adopt the Universal Declaration of Human Rights?"],
  ["¿En qué año se lanzó el Sputnik 1, el primer satélite artificial?", "1957", "In what year was Sputnik 1, the first artificial satellite, launched?"],
  ["¿En qué año alunizó el Apolo 11?", "1969", "In what year did Apollo 11 land on the Moon?"],
  ["¿En qué año se abrieron los pasos fronterizos del Muro de Berlín?", "1989", "In what year did the Berlin Wall's border crossings open?"],
  ["¿En qué año entró en vigor el Tratado de Maastricht, que creó la Unión Europea?", "1993", "In what year did the Maastricht Treaty that created the European Union enter into force?"],
  ["¿En qué año tomó posesión Nelson Mandela como presidente de Sudáfrica?", "1994", "In what year was Nelson Mandela inaugurated as president of South Africa?"]
]);

var Historia = (function () {
  "use strict";

  // Desfase máximo en años, desde Nubecita hasta Hueso de Oro.
  var MARGENES = [150, 70, 50, 25, 10, 0];

  function rango(anio) {
    if (anio < 1000) return [1, 1200];
    if (anio < 1650) return [1000, 1900];
    if (anio < 1850) return [1500, 2000];
    if (anio < 1950) return [1700, 2000];
    return [1800, Math.max(2100, anio)];
  }

  function leerAnio(raw, min, max) {
    var anio = +raw;
    return /^[0-9]{1,4}$/.test(raw) && anio >= min && anio <= max ? anio : null;
  }

  function evaluar(raw, objetivo) {
    var limites = rango(objetivo);
    var intento = leerAnio(raw, limites[0], limites[1]);
    if (intento === null) return null;
    var diferencia = Math.abs(intento - objetivo);
    var tier = MARGENES.length - 1;
    while (tier >= 0 && diferencia > MARGENES[tier]) tier--;
    return { a: { name: String(intento), tier: tier }, diferencia: diferencia };
  }

  return { rango: rango, leerAnio: leerAnio, evaluar: evaluar, margenes: MARGENES };
})();
