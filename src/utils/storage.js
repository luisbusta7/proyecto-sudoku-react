/* storage.js
 * GUARDA LA PARTIDA ACTUAL Y LOS MEJORES TIEMPOS EN localStorage.
 * Los objetos se convierten a texto al guardar y se recuperan con JSON.parse.
 */

import { emptyNotes, isNotes } from "./notes.js";

const GAME_KEY = "sudoku-current-game";
const TIMES_KEY = "sudoku-best-times";
const SETTINGS_KEY = "sudoku-settings";
const LEVELS = ["easy", "medium", "hard"];

// Un tablero válido es una matriz de 9 filas con 9 números del 0 al 9.
function isBoard(board) {
  return (
    Array.isArray(board) &&
    board.length === 9 &&
    board.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 9 &&
        row.every((value) => Number.isInteger(value) && value >= 0 && value <= 9),
    )
  );
}

// Comprueba que la partida guardada tiene todos los datos que necesita la aplicación.
function isValidGame(game) {
  return (
    game !== null &&
    typeof game === "object" &&
    LEVELS.includes(game.level) &&
    Number.isInteger(game.seconds) &&
    game.seconds >= 0 &&
    typeof game.completed === "boolean" &&
    isBoard(game.puzzle) &&
    isBoard(game.current) &&
    isBoard(game.solution)
  );
}

// Serializa la partida porque localStorage solo permite almacenar texto.
// El historial de deshacer no se guarda para mantener ligero el almacenamiento.
function saveGame(game) {
  const { undo, redo, ...gameToSave } = game; // eslint-disable-line no-unused-vars
  localStorage.setItem(GAME_KEY, JSON.stringify(gameToSave));
}

// Recupera la partida guardada; si está dañada, la elimina y devuelve null.
function loadGame() {
  const savedGame = localStorage.getItem(GAME_KEY);

  if (!savedGame) return null;

  try {
    const game = JSON.parse(savedGame);

    if (isValidGame(game)) {
      // Las partidas guardadas con versiones anteriores no tienen notas ni pistas.
      return {
        ...game,
        notes: isNotes(game.notes) ? game.notes : emptyNotes(),
        hints: Number.isInteger(game.hints) && game.hints >= 0 ? game.hints : 0,
        mistakes: Number.isInteger(game.mistakes) && game.mistakes >= 0 ? game.mistakes : 0,
        undo: [],
        redo: [],
      };
    }
  } catch {
    // Si el JSON está dañado se continúa y se elimina más abajo.
  }

  localStorage.removeItem(GAME_KEY);
  return null;
}

// Recupera las mejores marcas o devuelve un objeto vacío si todavía no existen.
function loadBestTimes() {
  const savedTimes = localStorage.getItem(TIMES_KEY);

  if (!savedTimes) return {};

  try {
    const times = JSON.parse(savedTimes);

    if (times && typeof times === "object") return times;
  } catch {
    // Si el JSON está dañado se continúa y se elimina más abajo.
  }

  localStorage.removeItem(TIMES_KEY);
  return {};
}

// Solo sobrescribe la marca si es la primera o mejora el tiempo anterior.
function saveBestTime(level, seconds) {
  const times = loadBestTimes();

  if (!times[level] || seconds < times[level]) {
    times[level] = seconds;
    localStorage.setItem(TIMES_KEY, JSON.stringify(times));
    return true;
  }

  return false;
}

// Preferencias del jugador. "Avisar de errores" está desactivado por defecto.
function loadSettings() {
  const defaults = { checkMistakes: false };

  try {
    const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY));

    if (settings && typeof settings.checkMistakes === "boolean") {
      return { ...defaults, checkMistakes: settings.checkMistakes };
    }
  } catch {
    // Si el JSON está dañado se usan los valores por defecto.
  }

  return defaults;
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export default {
  saveGame,
  loadGame,
  loadBestTimes,
  saveBestTime,
  loadSettings,
  saveSettings,
};
