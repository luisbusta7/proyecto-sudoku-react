/* Actions.jsx
 * Botones para comprobar, resolver y reiniciar el tablero.
 */

// PUNTO 2 · CONTROLES DEL ALGORITMO DE BACKTRACKING
function Actions({ paused, onCheck, onSolve, onReset }) {
  return (
    <div className="actions">
      <button
        id="check-board"
        className="button button--secondary"
        type="button"
        disabled={paused}
        onClick={onCheck}
      >
        Comprobar
      </button>
      <button
        id="solve-board"
        className="button button--dark"
        type="button"
        disabled={paused}
        onClick={onSolve}
      >
        Resolver
      </button>
      <button
        id="reset-board"
        className="button button--ghost"
        type="button"
        disabled={paused}
        onClick={onReset}
      >
        Reiniciar
      </button>
    </div>
  );
}

export default Actions;
