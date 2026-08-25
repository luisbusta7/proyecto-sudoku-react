/* board.js
 * CREA Y LEE LAS CASILLAS DEL TABLERO DE SUDOKU.
 * También conecta cada casilla con los eventos del usuario, aplica los estados
 * visuales y permite recorrer el tablero con las flechas del teclado.
 */

// Estas variables conservan las referencias al DOM y a la función que avisa de los cambios.
let boardContainer = null;
let boardInputs = [];
let changeHandler = null;

// Recibe desde main.js el contenedor del tablero y la función que guardará cada cambio.
function configureBoard(container, onChange) {
  boardContainer = container;
  changeHandler = onChange;
}

function createBoard(board) {
  // El tablero se vuelve a construir desde cero para evitar eventos o casillas duplicadas.
  boardInputs = [];
  boardContainer.innerHTML = "";

  // Los dos bucles anidados representan las 9 filas y las 9 columnas del Sudoku.
  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      const value = board[row][column];
      const input = document.createElement("input");

      input.className = "sudoku-board__cell";
      input.type = "text";
      input.inputMode = "numeric";
      input.maxLength = 1;
      input.dataset.row = row;
      input.dataset.column = column;
      input.setAttribute("aria-label", `Fila ${row + 1}, columna ${column + 1}`);

      // Las pistas iniciales no se pueden modificar y reciben un estilo diferente.
      if (value !== 0) {
        input.value = value;
        input.readOnly = true;
        input.classList.add("is-fixed");
      }

      input.addEventListener("input", () => handleInput(input));
      input.addEventListener("keydown", (event) => moveWithKeyboard(event, row, column));

      boardInputs.push(input);
      boardContainer.append(input);
    }
  }
}

// Convierte los 81 inputs del DOM en una matriz numérica de 9 × 9.
function getBoardValues() {
  const values = [];

  for (let row = 0; row < 9; row += 1) {
    const valuesRow = [];

    for (let column = 0; column < 9; column += 1) {
      valuesRow.push(0);
    }

    values.push(valuesRow);
  }

  // Los dataset permiten recuperar la fila y la columna de cada input.
  for (let index = 0; index < boardInputs.length; index += 1) {
    const input = boardInputs[index];
    const row = Number(input.dataset.row);
    const column = Number(input.dataset.column);

    values[row][column] = Number(input.value) || 0;
  }

  return values;
}

// Muestra una matriz en las casillas y, opcionalmente, señala los valores resueltos.
function setBoardValues(board, markAsSolved = false) {
  for (let index = 0; index < boardInputs.length; index += 1) {
    const input = boardInputs[index];
    const row = Number(input.dataset.row);
    const column = Number(input.dataset.column);

    input.value = board[row][column] || "";
    input.classList.remove("has-error", "is-correct");

    if (markAsSolved && !input.readOnly) {
      input.classList.add("is-solved");
    }
  }
}

// Recibe las coordenadas conflictivas del validador y las marca visualmente.
function markBoardErrors(conflicts) {
  for (let index = 0; index < boardInputs.length; index += 1) {
    boardInputs[index].classList.remove("has-error");
  }

  for (let index = 0; index < conflicts.length; index += 1) {
    const conflict = conflicts[index];
    const inputIndex = conflict.row * 9 + conflict.column;

    boardInputs[inputIndex].classList.add("has-error");
  }
}

// Diferencia las respuestas introducidas por el jugador cuando completa el Sudoku.
function markBoardCompleted() {
  for (let index = 0; index < boardInputs.length; index += 1) {
    const input = boardInputs[index];

    if (!input.readOnly) {
      input.classList.add("is-correct");
    }
  }
}

// Bloquea todas las casillas al finalizar o resolver la partida.
function lockBoard() {
  for (let index = 0; index < boardInputs.length; index += 1) {
    boardInputs[index].readOnly = true;
  }
}

// Solo admite los números del 1 al 9 y comunica el cambio a main.js.
function handleInput(input) {
  input.value = input.value.replace(/[^1-9]/g, "");
  input.classList.remove("has-error", "is-correct");

  if (changeHandler) {
    changeHandler();
  }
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

  boardInputs[nextRow * 9 + nextColumn].focus();
}

export default {
  configureBoard,
  createBoard,
  getBoardValues,
  setBoardValues,
  markBoardErrors,
  markBoardCompleted,
  lockBoard,
};
