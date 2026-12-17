/* Controls.jsx
 * Herramientas de edición (deshacer, rehacer, lápiz, borrar, pista) y
 * teclado numérico en pantalla con el recuento de números que faltan.
 * Incluye el ajuste "Avisar de errores" y el contador de errores de la partida.
 */

function Controls({
  disabled,
  notesMode,
  canUndo,
  canRedo,
  hints,
  checkMistakes,
  mistakes,
  counts,
  onNumber,
  onErase,
  onUndo,
  onRedo,
  onToggleNotes,
  onHint,
  onToggleCheckMistakes,
}) {
  return (
    <div className="controls">
      <div className="tools" role="toolbar" aria-label="Herramientas">
        <button type="button" className="tool" disabled={disabled || !canUndo} onClick={onUndo}>
          <span aria-hidden="true">↶</span> Deshacer
        </button>
        <button type="button" className="tool" disabled={disabled || !canRedo} onClick={onRedo}>
          <span aria-hidden="true">↷</span> Rehacer
        </button>
        <button
          type="button"
          className={notesMode ? "tool is-active" : "tool"}
          aria-pressed={notesMode}
          disabled={disabled}
          onClick={onToggleNotes}
        >
          <span aria-hidden="true">✎</span> Lápiz {notesMode ? "sí" : "no"}
        </button>
        <button type="button" className="tool" disabled={disabled} onClick={onErase}>
          <span aria-hidden="true">⌫</span> Borrar
        </button>
        <button type="button" className="tool" disabled={disabled} onClick={onHint}>
          <span aria-hidden="true">💡</span> Pista{hints > 0 ? ` (${hints})` : ""}
        </button>
      </div>

      <div className="mistakes">
        <label className="mistakes__toggle">
          <input type="checkbox" checked={checkMistakes} onChange={onToggleCheckMistakes} />
          Avisar de errores
        </label>
        {checkMistakes && <span className="mistakes__count">Errores: {mistakes}</span>}
      </div>

      <div className="numpad" role="group" aria-label="Teclado numérico">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
          const remaining = 9 - counts[digit];

          return (
            <button
              key={digit}
              type="button"
              className={remaining <= 0 ? "numpad__key is-done" : "numpad__key"}
              disabled={disabled}
              aria-label={`${digit}, faltan ${Math.max(remaining, 0)}`}
              onClick={() => onNumber(digit)}
            >
              <strong>{digit}</strong>
              <small>{Math.max(remaining, 0)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Controls;
