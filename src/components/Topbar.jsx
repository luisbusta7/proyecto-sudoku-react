/* Topbar.jsx
 * Barra superior de la partida: tiempo, botón de pausa y mejor marca.
 */

import formatTime from "../utils/formatTime.js";

// PUNTO 5 · TEMPORIZADOR Y MEJORES TIEMPOS
function Topbar({ seconds, bestTime, paused, completed, onTogglePause }) {
  return (
    <div className="game-card__topbar">
      <div className="metric">
        <span className="metric__label">Tiempo</span>
        <strong id="timer">{formatTime(seconds)}</strong>
      </div>
      <button
        id="pause-game"
        className="pause-button"
        type="button"
        aria-pressed={paused}
        disabled={completed}
        onClick={onTogglePause}
      >
        {paused ? "Reanudar" : "Pausar"}
      </button>
      <div className="metric metric--right">
        <span className="metric__label">Mejor marca</span>
        <strong id="best-time">{bestTime ? formatTime(bestTime) : "—"}</strong>
      </div>
    </div>
  );
}

export default Topbar;
