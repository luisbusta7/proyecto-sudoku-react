/* validator.js
 * COMPRUEBA LAS TRES REGLAS DEL SUDOKU: FILAS, COLUMNAS Y SUBCUADRANTES 3 × 3.
 * Además, detecta conflictos y diferencia entre un tablero lleno y uno completo.
 */

function isValidNumber(board, row, column, number) {
  if (board[row].includes(number)) return false; 

  for (let currentRow = 0; currentRow < 9; currentRow += 1) {
    if (board[currentRow][column] === number) return false;
  }

  // A partir de cualquier coordenada se calcula la esquina superior izquierda de su bloque.
  const firstRow = Math.floor(row / 3) * 3;
  const firstColumn = Math.floor(column / 3) * 3;

  for (let rowPosition = 0; rowPosition < 3; rowPosition += 1) {
    for (let columnPosition = 0; columnPosition < 3; columnPosition += 1) {
      if (board[firstRow + rowPosition][firstColumn + columnPosition] === number) return false;
    }
  }

  return true;
}


function getConflicts(board) {
  const conflicts = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      const value = board[row][column];

      if (value === 0) continue;

      // Se retira temporalmente el valor para que no se compare consigo mismo.
      board[row][column] = 0;

      if (!isValidNumber(board, row, column, value)) {
        conflicts.push({ row, column });
      }

      board[row][column] = value;
    }
  }

  return conflicts;
}

function isValidBoard(board) {
  return getConflicts(board).length === 0;
}

function isBoardFull(board) {
  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      if (board[row][column] === 0) return false;
    }
  }

  return true;
}


function isComplete(board) { 
  // Estar lleno no basta: además debe respetar todas las reglas del Sudoku.
  return isBoardFull(board) && isValidBoard(board); 
}

export default {
  isValidNumber,
  getConflicts,
  isValidBoard,
  isBoardFull,
  isComplete,
};
