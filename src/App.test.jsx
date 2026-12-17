import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App.jsx";

describe("App", () => {
  it("renders a 9 × 9 board ready to play", () => {
    render(<App />);

    const board = screen.getByLabelText("Tablero 9 por 9");

    expect(within(board).getAllByRole("button")).toHaveLength(81);
    expect(screen.getByText("Nuevo tablero preparado. ¡Buena suerte!")).toBeDefined();
  });
});
