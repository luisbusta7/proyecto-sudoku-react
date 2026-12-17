import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App.jsx";
import { GAMES_BY_LEVEL } from "./utils/generator.js";
import storage from "./utils/storage.js";

const { puzzle, solution } = GAMES_BY_LEVEL.easy[0];

// Partida guardada conocida para que los tests sepan qué número es correcto.
function saveGame(overrides = {}) {
  const game = {
    puzzle,
    solution,
    level: "easy",
    seconds: 30,
    current: puzzle.map((row) => [...row]),
    completed: false,
    ...overrides,
  };

  localStorage.setItem("sudoku-current-game", JSON.stringify(game));
}

// Puzzle al que solo le falta la casilla (0, 1).
function almostSolvedPuzzle() {
  const board = solution.map((row) => [...row]);
  board[0][1] = 0;
  return board;
}

function cell(row, column) {
  return screen.getByRole("button", { name: new RegExp(`^Fila ${row + 1}, columna ${column + 1},`) });
}

function enter(row, column, digit) {
  fireEvent.click(cell(row, column));
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${digit}, faltan`) }));
}

function wrongDigit(row, column) {
  return (solution[row][column] % 9) + 1;
}

function toggle() {
  return screen.getByRole("checkbox", { name: "Avisar de errores" });
}

// La casilla (0, 1) está vacía en el puzzle de prueba.
const ROW = 0;
const COLUMN = 1;

describe("mistake warning setting", () => {
  it("is off by default and does not mark wrong values", () => {
    saveGame();
    render(<App />);

    expect(toggle().checked).toBe(false);

    enter(ROW, COLUMN, wrongDigit(ROW, COLUMN));

    expect(cell(ROW, COLUMN).className).not.toContain("has-error");
    expect(screen.queryByText(/^Errores:/)).toBeNull();
  });

  it("marks a wrong value at once and counts the mistake when on", () => {
    saveGame();
    render(<App />);
    fireEvent.click(toggle());

    enter(ROW, COLUMN, wrongDigit(ROW, COLUMN));

    expect(cell(ROW, COLUMN).className).toContain("has-error");
    expect(screen.getByText("Errores: 1")).toBeDefined();
    expect(screen.getByText("Ese número no es correcto.")).toBeDefined();

    enter(ROW, COLUMN, solution[ROW][COLUMN]);

    expect(cell(ROW, COLUMN).className).not.toContain("has-error");
    expect(screen.getByText("Errores: 1")).toBeDefined();
  });

  it("remembers the setting and the mistake count after reloading", () => {
    saveGame();
    const { unmount } = render(<App />);
    fireEvent.click(toggle());
    enter(ROW, COLUMN, wrongDigit(ROW, COLUMN));
    unmount();

    render(<App />);

    expect(toggle().checked).toBe(true);
    expect(screen.getByText("Errores: 1")).toBeDefined();
  });

  it("resets the mistake count when the board is reset", () => {
    saveGame();
    render(<App />);
    fireEvent.click(toggle());
    enter(ROW, COLUMN, wrongDigit(ROW, COLUMN));

    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Reiniciar" }).at(-1));

    expect(screen.getByText("Errores: 0")).toBeDefined();
  });

  it("does not record a best time when the game had mistakes", () => {
    const almost = almostSolvedPuzzle();
    saveGame({ puzzle: almost, current: almost.map((row) => [...row]) });
    render(<App />);
    fireEvent.click(toggle());

    enter(ROW, COLUMN, wrongDigit(ROW, COLUMN));
    enter(ROW, COLUMN, solution[ROW][COLUMN]);

    expect(screen.getByText("¡Sudoku completado!")).toBeDefined();
    expect(storage.loadBestTimes()).toEqual({});
  });

  it("still records a best time for a game without mistakes", () => {
    const almost = almostSolvedPuzzle();
    saveGame({ puzzle: almost, current: almost.map((row) => [...row]) });
    render(<App />);
    fireEvent.click(toggle());

    enter(ROW, COLUMN, solution[ROW][COLUMN]);

    expect(screen.getByText("¡Sudoku completado y nuevo récord!")).toBeDefined();
    expect(storage.loadBestTimes()).toEqual({ easy: 30 });
  });

  it("loads games saved before the mistake counter existed with zero mistakes", () => {
    saveGame();

    expect(storage.loadGame().mistakes).toBe(0);
  });
});
