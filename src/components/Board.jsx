/* Board.jsx
 * Dibuja las 81 casillas del tablero, filtra lo que escribe el jugador y
 * permite recorrer el tablero con las flechas del teclado.
 */

import { useRef } from "react";

// PUNTO 4 · INTERFAZ GRÁFICA 9 × 9
function Board({ puzzle, current, errors, mark, locked, paused, onCellChange }) {
  // Guarda los 81 inputs para poder mover el foco con las flechas.
  const inputsRef = useRef([]);

  // Solo admite los números del 1 al 9.
  function handleChange(event, row, column) {
    const value = event.target.value.replace(/[^1-9]/g, "");
    onCellChange(row, column, Number(value) || 0);
  }

  // Calcula la casilla siguiente sin permitir que el foco salga de los límites del tablero.
  function moveWithKeyboard(event, row, column) {
    let rowMove = 0;
    let columnMove = 0;

    if (event.key === "ArrowUp") {
      rowMove = -1;
    } else if (event.key === "ArrowDown") {
      rowMove = 1;
    } else if (event.key === "ArrowLeft") {
      columnMove = -1;
    } else if (event.key === "ArrowRight") {
      columnMove = 1;
    } else {
      return;
    }

    event.preventDefault();

    const nextRow = Math.min(8, Math.max(0, row + rowMove));
    const nextColumn = Math.min(8, Math.max(0, column + columnMove));

    inputsRef.current[nextRow * 9 + nextColumn].focus();
  }

  const cells = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      const index = row * 9 + column;
      const isFixed = puzzle[row][column] !== 0;
      const hasError = errors.some((error) => error.row === row && error.column === column);

      let className = "sudoku-board__cell";
      if (isFixed) className += " is-fixed";
      if (hasError) className += " has-error";
      if (!isFixed && mark === "correct") className += " is-correct";
      if (!isFixed && mark === "solved") className += " is-solved";

      cells.push(
        <input
          key={index}
          ref={(element) => (inputsRef.current[index] = element)}
          className={className}
          type="text"
          inputMode="numeric"
          maxLength={1}
          data-row={row}
          data-column={column}
          aria-label={`Fila ${row + 1}, columna ${column + 1}`}
          value={current[row][column] || ""}
          readOnly={isFixed || locked}
          onChange={(event) => handleChange(event, row, column)}
          onKeyDown={(event) => moveWithKeyboard(event, row, column)}
        />,
      );
    }
  }

  return (
    <div className="board-stage">
      <div
        id="sudoku-board"
        className="sudoku-board"
        aria-label="Tablero 9 por 9"
        inert={paused}
      >
        {cells}
      </div>
      <div id="pause-overlay" className="pause-overlay" role="status" hidden={!paused}>
        <strong>Partida en pausa</strong>
        <span>Pulsa «Reanudar» para continuar.</span>
      </div>
    </div>
  );
}

export default Board;
