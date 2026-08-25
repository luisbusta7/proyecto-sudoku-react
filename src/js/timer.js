/* timer.js
 * CONTROLA EL TIEMPO DE JUEGO.
 * Incrementa los segundos, actualiza la interfaz y avisa a main.js para que
 * el tiempo acumulado también quede guardado.
 */

let timerElement = null;
let tickHandler = null;
let seconds = 0;
let intervalId = null;

// Recibe el elemento visual y la función que se ejecutará en cada segundo.
function configureTimer(element, onTick) {
  timerElement = element;
  tickHandler = onTick;
}

// Detiene cualquier intervalo anterior antes de crear uno nuevo para evitar duplicados.
function startTimer(initialSeconds = 0) {
  stopTimer();

  seconds = initialSeconds;
  renderTimer();

  runTimer();
}

// Crea el intervalo sin modificar el tiempo acumulado. También se usa al reanudar.
function runTimer() {
  if (intervalId !== null) return; 

  intervalId = setInterval(() => { 
    seconds += 1;
    renderTimer();

    if (tickHandler) {
      tickHandler();
    }
  }, 1000);
}

// Pausar conserva los segundos actuales para continuar desde el mismo punto.
function pauseTimer() {
  stopTimer();
}

function resumeTimer() {
  runTimer();
}

// clearInterval es seguro aunque todavía no exista un intervalo activo.
function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
}

// Reiniciar equivale a comenzar un nuevo contador desde cero.
function resetTimer() {
  startTimer(0);
}

// Permite mostrar el tiempo recuperado de una partida terminada.
function setTimerSeconds(newSeconds) {
  seconds = newSeconds;
  renderTimer();
}

// Expone el valor actual sin permitir que otros módulos modifiquen la variable directamente.
function getTimerSeconds() {
  return seconds;
}

// Convierte segundos en el formato MM:SS y completa con ceros a la izquierda.
function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

// Mantiene separadas la lógica del tiempo y su representación en el DOM.
function renderTimer() {
  timerElement.textContent = formatTime(seconds);
}

export default {
  configureTimer,
  startTimer,
  pauseTimer,
  resumeTimer,
  stopTimer,
  resetTimer,
  setTimerSeconds,
  getTimerSeconds,
  formatTime,
};
