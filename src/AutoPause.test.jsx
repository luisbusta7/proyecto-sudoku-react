import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

function setVisibility(state) {
  Object.defineProperty(document, "visibilityState", { value: state, configurable: true });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

function timerText() {
  return document.getElementById("timer").textContent;
}

describe("auto-pause when the page is hidden", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    setVisibility("visible");
    vi.useRealTimers();
  });

  it("pauses the game and stops the timer when the tab is hidden", () => {
    render(<App />);
    act(() => vi.advanceTimersByTime(2000));
    const before = timerText();

    setVisibility("hidden");
    act(() => vi.advanceTimersByTime(5000));

    expect(screen.getByRole("button", { name: "Reanudar" })).toBeDefined();
    expect(screen.getByText("Partida en pausa al salir de la página.")).toBeDefined();
    expect(timerText()).toBe(before);
  });

  it("stays paused when the player comes back until they resume", () => {
    render(<App />);

    setVisibility("hidden");
    setVisibility("visible");
    expect(screen.getByRole("button", { name: "Reanudar" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Reanudar" }));
    expect(screen.getByRole("button", { name: "Pausar" })).toBeDefined();
    expect(screen.getByText("Partida reanudada.")).toBeDefined();
  });

  it("does not pause a completed game", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Resolver" }));

    setVisibility("hidden");

    expect(screen.getByText("Sudoku resuelto mediante backtracking.")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Reanudar" })).toBeNull();
  });

  it("keeps a manually paused game paused", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));

    setVisibility("hidden");

    expect(screen.getByRole("button", { name: "Reanudar" })).toBeDefined();
    expect(screen.getByText("Partida en pausa.")).toBeDefined();
  });
});
