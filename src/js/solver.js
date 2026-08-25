/* solver.js
 * RESUELVE EL TABLERO DE SUDOKU UTILIZANDO RECURSIÓN Y BACKTRACKING.
 * Prueba valores válidos y retrocede cuando una elección impide completar el tablero.
 */

import validator from "./validator.js";

// Localiza la próxima decisión pendiente; null indica que no quedan huecos.
function findEmptyCell(board) {
  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      if (board[row][column] === 0) return [row, column];
    }
  }

  return null;
}

/* BACKTRACKING:
 * 1. Busca una casilla vacía.
 * 2. Prueba en ella cada número válido.
 * 3. Llama recursivamente a la función para resolver el resto.
 * 4. Si se llega a un callejón sin salida, borra el número y prueba el siguiente.
 */
function solveSudoku(board) {
  const emptyCell = findEmptyCell(board); 

  if (!emptyCell) return true; 
  
  const [row, column] = emptyCell; 

  // Cada iteración representa una rama distinta del árbol de posibilidades.
  for (let number = 1; number <= 9; number += 1) {
    if (validator.isValidNumber(board, row, column, number)) { 
      board[row][column] = number; 

      if (solveSudoku(board)) return true; 

      board[row][column] = 0; 
    }
  }

  // Ningún número funciona en esta posición: la llamada anterior debe retroceder.
  return false;
}

export default solveSudoku;
