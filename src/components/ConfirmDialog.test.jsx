import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App.jsx";

function getBoard() {
  return screen.getByLabelText("Tablero 9 por 9");
}

// Celdas con un valor escrito por el jugador (no fijo).
function playerValues() {
  return within(getBoard())
    .getAllByRole("button")
    .filter((cell) => cell.getAttribute("aria-label").includes(", valor "));
}

function selectFirstEmptyCell() {
  const cell = within(getBoard())
    .getAllByRole("button")
    .find((button) => button.getAttribute("aria-label").endsWith("vacía"));

  fireEvent.click(cell);
  return cell;
}

function enterValue() {
  selectFirstEmptyCell();
  fireEvent.click(screen.getByRole("button", { name: /^5, faltan/ }));
  expect(playerValues()).toHaveLength(1);
}

function enterNote() {
  selectFirstEmptyCell();
  fireEvent.click(screen.getByRole("button", { name: /Lápiz/ }));
  fireEvent.click(screen.getByRole("button", { name: /^5, faltan/ }));
}

function queryDialog() {
  return screen.queryByRole("alertdialog");
}

describe("confirmation before losing progress", () => {
  it("asks before starting a new board and keeps the game when cancelled", () => {
    render(<App />);
    enterValue();

    fireEvent.click(screen.getByRole("button", { name: "Nuevo tablero" }));

    const dialog = screen.getByRole("alertdialog");
    expect(within(dialog).getByText(/Se perderá el progreso de la partida actual/)).toBeDefined();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    expect(queryDialog()).toBeNull();
    expect(playerValues()).toHaveLength(1);
  });

  it("starts a new board after confirming", () => {
    render(<App />);
    enterValue();

    fireEvent.click(screen.getByRole("button", { name: "Nuevo tablero" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Nuevo tablero" }));

    expect(queryDialog()).toBeNull();
    expect(playerValues()).toHaveLength(0);
    expect(screen.getByText("Nuevo tablero preparado. ¡Buena suerte!")).toBeDefined();
  });

  it("reverts the level selector when changing level is cancelled", () => {
    render(<App />);
    enterValue();

    const select = screen.getByLabelText("Nivel");
    fireEvent.change(select, { target: { value: "hard" } });

    const dialog = screen.getByRole("alertdialog");
    expect(within(dialog).getByText(/Al cambiar de nivel/)).toBeDefined();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    expect(select.value).toBe("medium");
    expect(playerValues()).toHaveLength(1);
  });

  it("changes level after confirming", () => {
    render(<App />);
    enterValue();

    const select = screen.getByLabelText("Nivel");
    fireEvent.change(select, { target: { value: "hard" } });
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cambiar de nivel" }));

    expect(select.value).toBe("hard");
    expect(playerValues()).toHaveLength(0);
  });

  it("asks before resetting and clears the board after confirming", () => {
    render(<App />);
    enterValue();

    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Reiniciar" }));

    expect(playerValues()).toHaveLength(0);
    expect(screen.getByText("Tablero reiniciado.")).toBeDefined();
  });

  it("asks before solving and solves after confirming", () => {
    render(<App />);
    enterNote();

    fireEvent.click(screen.getByRole("button", { name: "Resolver" }));

    const dialog = screen.getByRole("alertdialog");
    expect(within(dialog).getByText(/no contará como récord/)).toBeDefined();

    fireEvent.click(within(dialog).getByRole("button", { name: "Resolver" }));

    expect(queryDialog()).toBeNull();
    expect(screen.getByText("Sudoku resuelto mediante backtracking.")).toBeDefined();
  });

  it("cancels with the Escape key and ignores game shortcuts while open", () => {
    render(<App />);
    enterValue();

    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    fireEvent.keyDown(window, { key: "Delete", code: "Delete" });
    expect(playerValues()).toHaveLength(1);

    fireEvent.keyDown(window, { key: "Escape", code: "Escape" });

    expect(queryDialog()).toBeNull();
    expect(playerValues()).toHaveLength(1);
  });

  it("runs the actions directly when there is no progress", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Nuevo tablero" }));
    expect(queryDialog()).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(queryDialog()).toBeNull();
    expect(screen.getByText("Tablero reiniciado.")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Nivel"), { target: { value: "easy" } });
    expect(queryDialog()).toBeNull();
    expect(screen.getByLabelText("Nivel").value).toBe("easy");

    fireEvent.click(screen.getByRole("button", { name: "Resolver" }));
    expect(queryDialog()).toBeNull();
    expect(screen.getByText("Sudoku resuelto mediante backtracking.")).toBeDefined();
  });
});
