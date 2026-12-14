/* notes.js
 * Notas a lápiz. Cada casilla guarda un número entero donde cada bit
 * representa un candidato (bit 0 = el 1, bit 8 = el 9). Así se guardan
 * fácilmente en localStorage como una matriz 9 × 9 de números.
 */

function emptyNotes() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function isNotes(notes) {
  return (
    Array.isArray(notes) &&
    notes.length === 9 &&
    notes.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 9 &&
        row.every((value) => Number.isInteger(value) && value >= 0 && value < 512),
    )
  );
}

function hasNote(value, digit) {
  return ((value >> (digit - 1)) & 1) === 1;
}

function toggleNote(value, digit) {
  return value ^ (1 << (digit - 1));
}

// Vacía las notas de la casilla y quita el número de las notas de su fila, columna y caja.
function clearPeerNotes(notes, row, column, digit) {
  const result = notes.map((notesRow) => [...notesRow]);
  const firstRow = Math.floor(row / 3) * 3;
  const firstColumn = Math.floor(column / 3) * 3;

  result[row][column] = 0;

  if (digit === 0) return result;

  const mask = ~(1 << (digit - 1));

  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      const samePeer =
        r === row ||
        c === column ||
        (r >= firstRow && r < firstRow + 3 && c >= firstColumn && c < firstColumn + 3);

      if (samePeer) result[r][c] &= mask;
    }
  }

  return result;
}

export { emptyNotes, isNotes, hasNote, toggleNote, clearPeerNotes };
