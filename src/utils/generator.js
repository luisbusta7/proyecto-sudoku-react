/* generator.js
 * SELECCIONA UN SUDOKU SEGÚN EL NIVEL DE DIFICULTAD.
 * Los tableros están preparados y comprobados previamente para garantizar que
 * cada uno sea válido y tenga una única solución. Antes de servirlos se
 * transforman para que cada partida sea un tablero distinto.
 */

// El valor 0 representa una casilla que el jugador debe completar.
const GAMES_BY_LEVEL = {
  easy: [
    {
      puzzle: [
        [4, 0, 8, 0, 3, 0, 0, 0, 9],
        [0, 0, 0, 4, 0, 0, 6, 0, 7],
        [6, 0, 0, 0, 5, 0, 4, 2, 0],
        [3, 7, 4, 5, 0, 6, 2, 8, 1],
        [0, 0, 1, 3, 0, 4, 5, 0, 0],
        [0, 9, 0, 0, 8, 1, 0, 7, 4],
        [0, 6, 3, 0, 1, 0, 0, 4, 2],
        [8, 0, 0, 0, 4, 0, 0, 6, 0],
        [7, 4, 2, 9, 0, 3, 0, 1, 5],
      ],
      solution: [
        [4, 2, 8, 6, 3, 7, 1, 5, 9],
        [1, 5, 9, 4, 2, 8, 6, 3, 7],
        [6, 3, 7, 1, 5, 9, 4, 2, 8],
        [3, 7, 4, 5, 9, 6, 2, 8, 1],
        [2, 8, 1, 3, 7, 4, 5, 9, 6],
        [5, 9, 6, 2, 8, 1, 3, 7, 4],
        [9, 6, 3, 8, 1, 5, 7, 4, 2],
        [8, 1, 5, 7, 4, 2, 9, 6, 3],
        [7, 4, 2, 9, 6, 3, 8, 1, 5],
      ],
    },
    {
      puzzle: [
        [8, 0, 0, 5, 6, 7, 0, 0, 3],
        [0, 0, 0, 4, 3, 2, 9, 8, 1],
        [0, 0, 0, 0, 1, 8, 0, 7, 0],
        [0, 8, 1, 0, 7, 9, 0, 0, 0],
        [0, 7, 6, 0, 2, 5, 0, 0, 0],
        [5, 0, 3, 1, 8, 0, 6, 0, 7],
        [0, 0, 0, 0, 0, 6, 8, 3, 4],
        [0, 4, 8, 7, 0, 1, 2, 6, 0],
        [0, 5, 2, 8, 4, 0, 0, 0, 9],
      ],
      solution: [
        [8, 1, 9, 5, 6, 7, 4, 2, 3],
        [7, 6, 5, 4, 3, 2, 9, 8, 1],
        [2, 3, 4, 9, 1, 8, 5, 7, 6],
        [4, 8, 1, 6, 7, 9, 3, 5, 2],
        [9, 7, 6, 3, 2, 5, 1, 4, 8],
        [5, 2, 3, 1, 8, 4, 6, 9, 7],
        [1, 9, 7, 2, 5, 6, 8, 3, 4],
        [3, 4, 8, 7, 9, 1, 2, 6, 5],
        [6, 5, 2, 8, 4, 3, 7, 1, 9],
      ],
    },
  ],
  medium: [
    {
      puzzle: [
        [0, 3, 0, 0, 6, 7, 9, 0, 2],
        [8, 0, 9, 0, 3, 0, 0, 7, 0],
        [0, 0, 5, 0, 0, 0, 4, 0, 0],
        [4, 0, 0, 0, 1, 0, 2, 0, 7],
        [9, 7, 0, 3, 0, 4, 6, 5, 0],
        [5, 1, 0, 0, 7, 0, 0, 4, 8],
        [6, 4, 0, 0, 5, 0, 8, 0, 0],
        [0, 0, 0, 8, 0, 3, 1, 0, 0],
        [0, 9, 0, 0, 0, 0, 7, 0, 0],
      ],
      solution: [
        [1, 3, 4, 5, 6, 7, 9, 8, 2],
        [8, 2, 9, 4, 3, 1, 5, 7, 6],
        [7, 6, 5, 9, 2, 8, 4, 1, 3],
        [4, 8, 3, 6, 1, 5, 2, 9, 7],
        [9, 7, 2, 3, 8, 4, 6, 5, 1],
        [5, 1, 6, 2, 7, 9, 3, 4, 8],
        [6, 4, 1, 7, 5, 2, 8, 3, 9],
        [2, 5, 7, 8, 9, 3, 1, 6, 4],
        [3, 9, 8, 1, 4, 6, 7, 2, 5],
      ],
    },
    {
      puzzle: [
        [0, 0, 5, 0, 4, 0, 1, 0, 0],
        [0, 6, 1, 0, 0, 0, 4, 0, 7],
        [7, 0, 4, 0, 0, 0, 5, 2, 9],
        [0, 0, 7, 0, 0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0, 2, 0, 5, 0],
        [2, 1, 9, 5, 7, 0, 8, 4, 6],
        [5, 0, 0, 0, 6, 4, 2, 0, 0],
        [0, 7, 6, 0, 0, 0, 0, 0, 0],
        [0, 8, 0, 0, 3, 5, 6, 7, 0],
      ],
      solution: [
        [9, 2, 5, 3, 4, 7, 1, 6, 8],
        [8, 6, 1, 2, 5, 9, 4, 3, 7],
        [7, 3, 4, 6, 1, 8, 5, 2, 9],
        [3, 5, 7, 4, 8, 6, 9, 1, 2],
        [6, 4, 8, 1, 9, 2, 7, 5, 3],
        [2, 1, 9, 5, 7, 3, 8, 4, 6],
        [5, 9, 3, 7, 6, 4, 2, 8, 1],
        [4, 7, 6, 8, 2, 1, 3, 9, 5],
        [1, 8, 2, 9, 3, 5, 6, 7, 4],
      ],
    },
  ],
  hard: [
    {
      puzzle: [
        [7, 0, 0, 6, 0, 1, 0, 0, 5],
        [0, 0, 1, 0, 9, 0, 8, 0, 0],
        [0, 0, 0, 8, 0, 3, 0, 0, 1],
        [4, 0, 0, 0, 0, 0, 0, 6, 0],
        [8, 3, 0, 0, 0, 9, 0, 4, 0],
        [0, 0, 0, 5, 0, 0, 0, 0, 2],
        [0, 7, 8, 0, 0, 0, 9, 1, 4],
        [0, 0, 0, 9, 0, 0, 0, 0, 8],
        [0, 0, 0, 0, 5, 0, 2, 3, 6],
      ],
      solution: [
        [7, 8, 3, 6, 2, 1, 4, 9, 5],
        [2, 6, 1, 4, 9, 5, 8, 7, 3],
        [9, 4, 5, 8, 7, 3, 6, 2, 1],
        [4, 5, 7, 3, 8, 2, 1, 6, 9],
        [8, 3, 2, 1, 6, 9, 5, 4, 7],
        [6, 1, 9, 5, 4, 7, 3, 8, 2],
        [5, 7, 8, 2, 3, 6, 9, 1, 4],
        [3, 2, 6, 9, 1, 4, 7, 5, 8],
        [1, 9, 4, 7, 5, 8, 2, 3, 6],
      ],
    },
    {
      puzzle: [
        [0, 6, 0, 0, 0, 0, 8, 7, 0],
        [0, 0, 0, 0, 0, 8, 0, 3, 6],
        [7, 1, 8, 0, 0, 0, 9, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 2, 0],
        [0, 8, 0, 0, 4, 3, 0, 0, 0],
        [0, 0, 0, 2, 0, 7, 3, 0, 4],
        [0, 3, 1, 4, 5, 6, 0, 9, 0],
        [0, 5, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 1, 6, 4, 0],
      ],
      solution: [
        [3, 6, 4, 5, 2, 9, 8, 7, 1],
        [5, 2, 9, 7, 1, 8, 4, 3, 6],
        [7, 1, 8, 3, 6, 4, 9, 5, 2],
        [1, 4, 3, 6, 9, 5, 7, 2, 8],
        [2, 8, 7, 1, 4, 3, 5, 6, 9],
        [6, 9, 5, 2, 8, 7, 3, 1, 4],
        [8, 3, 1, 4, 5, 6, 2, 9, 7],
        [4, 5, 6, 9, 7, 2, 1, 8, 3],
        [9, 7, 2, 8, 3, 1, 6, 4, 5],
      ],
    },
  ],
};

/* TRANSFORMACIONES
 * Cada tablero del catálogo se convierte en otro distinto con cambios que
 * conservan las reglas: renombrar los dígitos, reordenar filas dentro de su
 * banda, reordenar las bandas (y lo mismo con columnas) y trasponer. La
 * solución sigue siendo única y la dificultad no cambia.
 */

// Baraja una copia de la lista (algoritmo de Fisher-Yates).
function shuffle(items, random) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// Orden aleatorio de las 9 líneas: primero las bandas y después las líneas de cada banda.
function shuffleLines(random) {
  return shuffle([0, 1, 2], random).flatMap((band) =>
    shuffle([0, 1, 2], random).map((line) => band * 3 + line),
  );
}

function transformGame(game, random) {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], random);
  const rowOrder = shuffleLines(random);
  const columnOrder = shuffleLines(random);
  const transpose = random() < 0.5;

  // El 0 (casilla vacía) se mantiene; el resto de dígitos se renombra.
  const transformBoard = (board) =>
    Array.from({ length: 9 }, (_, row) =>
      Array.from({ length: 9 }, (_, column) => {
        const [sourceRow, sourceColumn] = transpose ? [column, row] : [row, column];
        const value = board[rowOrder[sourceRow]][columnOrder[sourceColumn]];

        return value === 0 ? 0 : digits[value - 1];
      }),
    );

  return {
    puzzle: transformBoard(game.puzzle),
    solution: transformBoard(game.solution),
  };
}

// Escoge uno de los tableros del nivel solicitado y lo transforma en una variante nueva.
// random se puede sustituir (por ejemplo en los tests) para obtener resultados reproducibles.
function generateSudoku(level = "medium", random = Math.random) {
  const games = GAMES_BY_LEVEL[level] || GAMES_BY_LEVEL.medium;
  const randomIndex = Math.floor(random() * games.length);

  // Se crean tableros nuevos, así que la partida nunca modifica el catálogo original.
  return transformGame(games[randomIndex], random);
}

export { GAMES_BY_LEVEL };
export default generateSudoku;
