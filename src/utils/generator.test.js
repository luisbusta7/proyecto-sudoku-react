import { describe, expect, it } from "vitest";
import generateSudoku, { GAMES_BY_LEVEL } from "./generator.js";
import validator from "./validator.js";

const LEVELS = ["easy", "medium", "hard"];

// Generador pseudoaleatorio con semilla para que cada test sea reproducible.
function seededRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function countGivens(board) {
  return board.flat().filter((value) => value !== 0).length;
}

// Cuenta soluciones hasta un máximo para saber si la solución es única.
function countSolutions(board, limit = 2) {
  for (let row = 0; row < 9; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      if (board[row][column] !== 0) continue;

      let total = 0;

      for (let digit = 1; digit <= 9 && total < limit; digit += 1) {
        if (validator.isValidNumber(board, row, column, digit)) {
          board[row][column] = digit;
          total += countSolutions(board, limit - total);
          board[row][column] = 0;
        }
      }

      return total;
    }
  }

  return 1;
}

describe("generateSudoku", () => {
  LEVELS.forEach((level) => {
    it(`returns valid ${level} games with a unique solution and the same number of givens`, () => {
      const catalogGivens = GAMES_BY_LEVEL[level].map((game) => countGivens(game.puzzle));

      for (let seed = 1; seed <= 5; seed += 1) {
        const { puzzle, solution } = generateSudoku(level, seededRandom(seed));

        expect(validator.isComplete(solution)).toBe(true);
        expect(catalogGivens).toContain(countGivens(puzzle));

        puzzle.forEach((row, rowIndex) =>
          row.forEach((value, columnIndex) => {
            if (value !== 0) expect(value).toBe(solution[rowIndex][columnIndex]);
          }),
        );

        expect(countSolutions(puzzle.map((row) => [...row]))).toBe(1);
      }
    });
  });

  it("offers many different boards per level, not just the catalog ones", () => {
    const puzzles = new Set();

    for (let seed = 1; seed <= 20; seed += 1) {
      puzzles.add(JSON.stringify(generateSudoku("medium", seededRandom(seed)).puzzle));
    }

    expect(puzzles.size).toBeGreaterThanOrEqual(15);
  });

  it("works with the default random source", () => {
    const { puzzle, solution } = generateSudoku("easy");

    expect(validator.isComplete(solution)).toBe(true);
    expect(puzzle).toHaveLength(9);
  });

  it("falls back to medium for an unknown level", () => {
    const { puzzle } = generateSudoku("unknown", seededRandom(3));
    const mediumGivens = GAMES_BY_LEVEL.medium.map((game) => countGivens(game.puzzle));

    expect(mediumGivens).toContain(countGivens(puzzle));
  });

  it("never modifies the catalog when the returned game is edited", () => {
    const before = JSON.stringify(GAMES_BY_LEVEL);
    const { puzzle, solution } = generateSudoku("hard", seededRandom(7));

    puzzle[0][0] = 9;
    solution[0][0] = 9;

    expect(JSON.stringify(GAMES_BY_LEVEL)).toBe(before);
  });
});
