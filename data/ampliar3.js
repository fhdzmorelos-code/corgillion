// Respuestas de otra IA (ver PROMPT_AMPLIAR_RESPUESTAS.md).
// Pega sus filas entre las dos líneas "PEGA AQUÍ". Cada fila es:
//   ["Nombra ...", "nivel 0", "nivel 1", "nivel 2", "nivel 3", "nivel 4", "nivel 5"],
// Las respuestas que ya existan se juntan solas; "Existente/Alias" agrega un alias a la que ya estaba.
(function (filas) {
  ["clasica", "deportes", "geografia"].forEach(function (c) { CC.completarFilas(c, filas); });
})([
// ===== PEGA AQUÍ (debajo de esta línea) =====

// ===== PEGA AQUÍ (arriba de esta línea) =====
]);
