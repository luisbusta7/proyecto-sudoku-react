/* Board.jsx
 * Dibuja las 81 casillas del tablero. El jugador selecciona una casilla y
 * escribe con el teclado o con el teclado numérico en pantalla (Controls).
 * Resalta la fila, columna y caja de la casilla elegida y los números iguales.
 */

import { useEffect, useRef } from "react";
import { hasNote } from "../utils/notes.js";

function isPeer(row, column, selected) {
  return (
    row === selected.row ||
    column === selected.column ||
    (Math.floor(row / 3) === Math.floor(selected.row / 3) &&
      Math.floor(column / 3) === Math.floor(selected.column / 3))
  );
}

function getLabel(row, column, value, isFixed) {
  const position = `Fila ${row + 1}, columna ${column + 1}`;

  if (value === 0) return `${position}, vacía`;

  return `${position}, ${isFixed ? "número fijo" : "valor"} ${value}`;
}

// PUNTO 4 · INTERFAZ GRÁFICA 9 × 9
function Board({ puzzle, current, notes, errors, mark, paused, selected, onSelect }) {
  const boardRef = useRef(null);

  // Si el foco ya estaba en el tablero, lo acompaña cuando se mueve la selección con las flechas.
  useEffect(() => {
    const board = boardRef.current;

    if (selected && board.contains(document.activeElement)) {
      board.children[selected.row * 9 + selected.column].focus();
    }
  }, [selected]);

  const selectedValue = selected ? current[selected.row][selected.column] : 0;
  const cells = [];

  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      const index = row * 9 + column;
      const value = current[row][column];
      const isFixed = puzzle[row][column] !== 0;
      const isSelected = selected && selected.row === row && selected.column === column;
      const hasError = errors.some((error) => error.row === row && error.column === column);

      let className = "sudoku-board__cell";
      if (isFixed) className += " is-fixed";
      if (selected && !isSelected && isPeer(row, column, selected)) className += " is-peer";
      if (selectedValue !== 0 && value === selectedValue) className += " is-same";
      if (isSelected) className += " is-selected";
      if (hasError) className += " has-error";
      if (!isFixed && mark === "correct") className += " is-correct";
      if (!isFixed && mark === "solved") className += " is-solved";

      // Solo hay una casilla con tabIndex 0 para no llenar la tabulación de 81 paradas.
      const isTabStop = selected ? isSelected : index === 0;

      cells.push(
        <button
          key={index}
          type="button"
          className={className}
          tabIndex={isTabStop ? 0 : -1}
          aria-label={getLabel(row, column, value, isFixed)}
          aria-pressed={Boolean(isSelected)}
          onClick={() => onSelect({ row, column })}
        >
          {value !== 0 ? (
            value
          ) : notes[row][column] !== 0 ? (
            <span className="sudoku-board__notes" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <span key={digit}>{hasNote(notes[row][column], digit) ? digit : ""}</span>
              ))}
            </span>
          ) : null}
        </button>,
      );
    }
  }

  return (
    <div className="board-stage">
      <div
        id="sudoku-board"
        ref={boardRef}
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
