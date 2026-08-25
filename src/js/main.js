/* main.js
 * COORDINA TODOS LOS MÓDULOS DE LA APLICACIÓN.
 * Mantiene el estado de la partida y responde a las acciones del usuario.
 */

import board from "./board.js";
import generateSudoku from "./generator.js";
import solveSudoku from "./solver.js";
import storage from "./storage.js";
import timer from "./timer.js";
import validator from "./validator.js";

// Referencias a los elementos de la interfaz que JavaScript necesita actualizar.
const boardElement = document.getElementById("sudoku-board");
const difficultySelect = document.getElementById("difficulty");
const messageElement = document.getElementById("message");
const timerElement = document.getElementById("timer");
const bestTimeElement = document.getElementById("best-time");
const gameCard = document.querySelector(".game-card");
const pauseButton = document.getElementById("pause-game");
const pauseOverlay = document.getElementById("pause-overlay");
const newGameButton = document.getElementById("new-game");
const checkButton = document.getElementById("check-board");
const solveButton = document.getElementById("solve-board");
const resetButton = document.getElementById("reset-board");

// Única fuente de verdad de la partida actual.
let game = null;
let gamePaused = false;

// Punto de entrada: configura los módulos y recupera una partida o crea una nueva.
function init() {
  board.configureBoard(boardElement, onBoardChange);
  timer.configureTimer(timerElement, saveCurrentGame);
  addEvents();

  const savedGame = storage.loadGame();

  if (savedGame) {
    restoreGame(savedGame);
  } else {
    newGame();
  }
}

// Centraliza la asociación entre los controles de la interfaz y sus funciones.
function addEvents() {
  newGameButton.addEventListener("click", newGame);
  checkButton.addEventListener("click", checkBoard);
  solveButton.addEventListener("click", solveBoard);
  resetButton.addEventListener("click", resetBoard);
  pauseButton.addEventListener("click", togglePause);
  difficultySelect.addEventListener("change", newGame);
}

// Selecciona y almacena el estado inicial de una partida según la dificultad elegida.
function newGame() {
  const level = difficultySelect.value;
  const selectedGame = generateSudoku(level);

  game = {
    puzzle: selectedGame.puzzle,
    solution: selectedGame.solution,
    level: level,
    seconds: 0,
    current: selectedGame.puzzle.map((row) => [...row]),
    completed: false,
  };

  board.createBoard(game.puzzle);
  timer.startTimer();
  gamePaused = false;
  updatePauseInterface();
  showMessage("Nuevo tablero preparado. ¡Buena suerte!", "info");
  updateBestTime();
  saveCurrentGame();
}

// Comprueba repeticiones y distingue entre tablero incompleto y Sudoku terminado.
function checkBoard() {
  const boardValues = board.getBoardValues();
  const conflicts = validator.getConflicts(boardValues);

  board.markBoardErrors(conflicts);

  if (conflicts.length > 0) {
    showMessage("Revisa las casillas en rojo: hay valores repetidos.", "error");
  } else if (validator.isComplete(boardValues)) {
    finishGame();
  } else {
    showMessage("Todo correcto hasta ahora. Sigue así.", "success");
  }
}

// Valida primero los datos del jugador y después delega la resolución al backtracking.
function solveBoard() {
  const boardValues = board.getBoardValues();
  const conflicts = validator.getConflicts(boardValues);

  if (conflicts.length > 0) {
    board.markBoardErrors(conflicts);
    showMessage("Hay números repetidos. Corrige las casillas marcadas.", "error");
    return;
  }

  // Se resuelve una copia para no modificar directamente el estado visible del jugador.
  const solvedBoard = boardValues.map((row) => [...row]);
  const hasSolution = solveSudoku(solvedBoard);

  if (!hasSolution) {
    showMessage("Este Sudoku no tiene solución.", "error");
    return;
  }

  board.setBoardValues(solvedBoard, true);
  board.lockBoard();
  timer.stopTimer();
  showMessage("Sudoku resuelto mediante backtracking.", "success");

  game.current = solvedBoard;
  game.completed = true;
  updatePauseInterface();

  saveCurrentGame();
}

// Recupera las pistas originales y reinicia tanto el estado como el temporizador.
function resetBoard() {
  game.current = game.puzzle.map((row) => [...row]);
  game.completed = false;

  board.createBoard(game.puzzle);
  timer.resetTimer();
  gamePaused = false;
  updatePauseInterface();
  showMessage("Tablero reiniciado.", "info");
  saveCurrentGame();
}

// Guarda cada movimiento y lanza la comprobación automática al llenar el tablero.
function onBoardChange() {
  game.current = board.getBoardValues();
  saveCurrentGame();

  if (validator.isBoardFull(game.current)) {
    checkBoard();
  }
}

// Cierra una partida correcta, bloquea el tablero y registra una posible mejor marca.
function finishGame() {
  timer.stopTimer();
  board.markBoardCompleted();
  board.lockBoard();

  game.completed = true;
  updatePauseInterface();

  const isRecord = storage.saveBestTime(game.level, timer.getTimerSeconds());

  if (isRecord) {
    showMessage("¡Sudoku completado y nuevo récord!", "success");
  } else {
    showMessage("¡Sudoku completado!", "success");
  }

  updateBestTime();
  saveCurrentGame();
}

// Reconstruye la interfaz a partir de una partida previamente validada en storage.js.
function restoreGame(savedGame) {
  game = savedGame;
  gamePaused = false;
  difficultySelect.value = savedGame.level;

  board.createBoard(savedGame.puzzle);
  board.setBoardValues(savedGame.current, savedGame.completed);

  if (savedGame.completed) {
    board.lockBoard();
    timer.setTimerSeconds(savedGame.seconds);
    showMessage(
      "Partida anterior completada. Crea un tablero nuevo para continuar.",
      "success",
    );
  } else {
    timer.startTimer(savedGame.seconds);
    showMessage("Partida recuperada desde el último punto guardado.", "info");
  }

  updatePauseInterface();
  updateBestTime();
}

// Alterna entre pausa y reanudación sin reiniciar el tiempo acumulado.
function togglePause() {
  if (!game || game.completed) 
    return;

  if (gamePaused) { 
    timer.resumeTimer();
    gamePaused = false;
    showMessage("Partida reanudada.", "info");
  } else {
    timer.pauseTimer();
    gamePaused = true;
    showMessage("Partida en pausa.", "info");
  }

  updatePauseInterface();
  saveCurrentGame();
}

// Mantiene sincronizados el botón, el tablero oculto y los controles bloqueados.
function updatePauseInterface() {
  const pauseUnavailable = !game || game.completed;

  pauseButton.disabled = pauseUnavailable;
  pauseButton.textContent = gamePaused ? "Reanudar" : "Pausar";
  pauseButton.setAttribute("aria-pressed", String(gamePaused));

  gameCard.classList.toggle("is-paused", gamePaused);
  pauseOverlay.hidden = !gamePaused;
  boardElement.inert = gamePaused;

  checkButton.disabled = gamePaused;
  solveButton.disabled = gamePaused;
  resetButton.disabled = gamePaused;
}

// Sincroniza el tiempo y las casillas actuales antes de persistir la partida.
function saveCurrentGame() {
  if (!game) return; 

  game.seconds = timer.getTimerSeconds();
  game.current = board.getBoardValues();

  storage.saveGame(game);
}

// Muestra la mejor marca correspondiente al nivel de la partida actual.
function updateBestTime() {
  const bestTimes = storage.loadBestTimes();
  const bestTime = bestTimes[game.level];

  if (bestTime) {
    bestTimeElement.textContent = timer.formatTime(bestTime);
  } else {
    bestTimeElement.textContent = "—";
  }
}

// Un mismo elemento sirve para mensajes informativos, correctos o de error.
function showMessage(text, type) {
  messageElement.textContent = text;
  messageElement.className = `message message--${type}`;
}

init(); // Inicia la aplicación cuando el módulo termina de cargarse.
