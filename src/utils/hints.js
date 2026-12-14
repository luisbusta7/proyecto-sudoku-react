/* hints.js
 * Calcula una pista explicada. Busca primero una deducción sencilla
 * ("solo cabe un número" o "único lugar de su fila/columna/caja") y, si no
 * la hay, revela el valor de la solución.
 */

import validator from "./validator.js";

function getCandidates(board, row, column) {
  const candidates = [];

  for (let digit = 1; digit <= 9; digit += 1) {
    if (validator.isValidNumber(board, row, column, digit)) candidates.push(digit);
  }

  return candidates;
}

// Devuelve las tres "unidades" (fila, columna y caja) que contienen la casilla.
function getUnits(row, column) {
  const firstRow = Math.floor(row / 3) * 3;
  const firstColumn = Math.floor(column / 3) * 3;
  const rowCells = [];
  const columnCells = [];
  const boxCells = [];

  for (let i = 0; i < 9; i += 1) {
    rowCells.push([row, i]);
    columnCells.push([i, column]);
    boxCells.push([firstRow + Math.floor(i / 3), firstColumn + (i % 3)]);
  }

  return [
    { name: "fila", cells: rowCells },
    { name: "columna", cells: columnCells },
    { name: "caja", cells: boxCells },
  ];
}

// Intenta justificar el valor de una casilla con una técnica básica.
function explain(board, solution, row, column) {
  const digit = solution[row][column];
  const candidates = getCandidates(board, row, column);

  if (candidates.length === 1 && candidates[0] === digit) {
    return `Aquí solo cabe el ${digit}: los demás números ya están en su fila, columna o caja.`;
  }

  for (const unit of getUnits(row, column)) {
    if (!candidates.includes(digit)) break;

    const places = unit.cells.filter(
      ([r, c]) => board[r][c] === 0 && validator.isValidNumber(board, r, c, digit),
    );

    if (places.length === 1) {
      return `El ${digit} solo puede ir en esta casilla dentro de su ${unit.name}.`;
    }
  }

  return null;
}

// selected: casilla elegida por el jugador ({ row, column }) o null.
function getHint(board, solution, selected) {
  const empties = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      if (board[row][column] === 0) empties.push({ row, column });
    }
  }

  if (empties.length === 0) return null;

  const selectedIsEmpty =
    selected && board[selected.row][selected.column] === 0;

  // Si el jugador eligió una casilla vacía, la pista trata de esa casilla.
  const targets = selectedIsEmpty ? [selected] : empties;

  for (const { row, column } of targets) {
    const reason = explain(board, solution, row, column);

    if (reason) return { row, column, value: solution[row][column], reason };
  }

  const { row, column } = targets[0];

  return {
    row,
    column,
    value: solution[row][column],
    reason: "No hay una deducción sencilla; se ha revelado el valor de esta casilla.",
  };
}

export default getHint;
