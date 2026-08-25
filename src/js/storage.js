/* storage.js
 * GUARDA LA PARTIDA ACTUAL Y LOS MEJORES TIEMPOS EN localStorage.
 * Los objetos se convierten a texto al guardar y se recuperan con JSON.parse.
 */

const GAME_KEY = "sudoku-current-game";
const TIMES_KEY = "sudoku-best-times";

// Serializa la partida porque localStorage solo permite almacenar texto.
function saveGame(game) {
  localStorage.setItem(GAME_KEY, JSON.stringify(game));
}

// Recupera la partida guardada; si el JSON está dañado, lo elimina y devuelve null.
function loadGame() {
  const savedGame = localStorage.getItem(GAME_KEY);

  if (!savedGame) return null;

  try {
    return JSON.parse(savedGame);
  } catch {
    localStorage.removeItem(GAME_KEY);
    return null;
  }
}

// Recupera las mejores marcas o devuelve un objeto vacío si todavía no existen.
function loadBestTimes() {
  const savedTimes = localStorage.getItem(TIMES_KEY);

  if (!savedTimes) return {};

  try {
    const times = JSON.parse(savedTimes);

    return times && typeof times === "object" ? times : {};
  } catch {
    localStorage.removeItem(TIMES_KEY);
    return {};
  }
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

export default {
  saveGame,
  loadGame,
  loadBestTimes,
  saveBestTime,
};
