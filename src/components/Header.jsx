/* Header.jsx
 * Cabecera con el título, el selector de nivel y el botón de nuevo tablero.
 */

// PUNTO 1 · SELECCIÓN ALEATORIA DE UN TABLERO SEGÚN SU DIFICULTAD
function Header({ difficulty, onDifficultyChange, onNewGame }) {
  return (
    <header className="hero">
      <div>
        <p className="project-label">Proyecto React</p>
        <h1>
          Sudoku<span>.for(Alicia)</span>
        </h1>
        <h2>
          <strong>LA ÚNICA CONSTANTE ENTRE TANTAS VARIABLES.</strong>
        </h2>
        <p className="hero__text">
          Entrena tu lógica o deja que el algoritmo encuentre la solución.
        </p>
      </div>

      <div className="level-control">
        <label htmlFor="difficulty">Nivel</label>
        <select
          id="difficulty"
          value={difficulty}
          onChange={(event) => onDifficultyChange(event.target.value)}
        >
          <option value="easy">Fácil</option>
          <option value="medium">Medio</option>
          <option value="hard">Difícil</option>
        </select>
        <button
          id="new-game"
          className="button button--primary"
          type="button"
          onClick={onNewGame}
        >
          Nuevo tablero
        </button>
      </div>
    </header>
  );
}

export default Header;
