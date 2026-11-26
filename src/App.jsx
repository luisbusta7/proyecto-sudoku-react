/* App.jsx
 * COORDINA TODA LA APLICACIÓN.
 * Mantiene el estado de la partida y responde a las acciones del usuario.
 */

import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Topbar from "./components/Topbar.jsx";
import Board from "./components/Board.jsx";
import Actions from "./components/Actions.jsx";
import Footer from "./components/Footer.jsx";
import useGameTimer from "./hooks/useGameTimer.js";
import generateSudoku from "./utils/generator.js";
import solveSudoku from "./utils/solver.js";
import storage from "./utils/storage.js";
import validator from "./utils/validator.js";

function createGame(level) {
  const selectedGame = generateSudoku(level);

  return {
    puzzle: selectedGame.puzzle,
    solution: selectedGame.solution,
    level: level,
    seconds: 0,
    current: selectedGame.puzzle.map((row) => [...row]),
    completed: false,
  };
}

function getStartMessage(savedGame) {
  if (!savedGame) {
    return { text: "Nuevo tablero preparado. ¡Buena suerte!", type: "info" };
  }

  if (savedGame.completed) {
    return {
      text: "Partida anterior completada. Crea un tablero nuevo para continuar.",
      type: "success",
    };
  }

  return { text: "Partida recuperada desde el último punto guardado.", type: "info" };
}

function App() {
  // Partida guardada en localStorage (solo se lee una vez al abrir la página).
  const [savedGame] = useState(storage.loadGame);

  // Única fuente de verdad de la partida actual.
  const [game, setGame] = useState(() => savedGame || createGame("medium"));
  const [difficulty, setDifficulty] = useState(savedGame ? savedGame.level : "medium");
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState(() => getStartMessage(savedGame));
  const [bestTimes, setBestTimes] = useState(storage.loadBestTimes);

  // Casillas con error y estilo final del tablero ("", "correct" o "solved").
  const [errors, setErrors] = useState([]);
  const [mark, setMark] = useState(savedGame && savedGame.completed ? "solved" : "");

  useGameTimer(setGame, paused, game.completed);

  useEffect(() => {
    storage.saveGame(game);
  }, [game]);

  function newGame(level) {
    setGame(createGame(level));
    setErrors([]);
    setMark("");
    setPaused(false);
    showMessage("Nuevo tablero preparado. ¡Buena suerte!", "info");
  }

  function changeDifficulty(level) {
    setDifficulty(level);
    newGame(level);
  }

  // Comprueba repeticiones y distingue entre tablero incompleto y Sudoku terminado.
  function checkBoard(boardValues) {
    const conflicts = validator.getConflicts(boardValues);

    setErrors(conflicts);

    if (conflicts.length > 0) {
      showMessage("Revisa las casillas en rojo: hay valores repetidos.", "error");
    } else if (validator.isComplete(boardValues)) {
      finishGame();
    } else {
      showMessage("Todo correcto hasta ahora. Sigue así.", "success");
    }
  }

  // Valida primero los datos del jugador y después delega la resolución al backtracking.
  function solveBoard() {
    const conflicts = validator.getConflicts(game.current);

    if (conflicts.length > 0) {
      setErrors(conflicts);
      showMessage("Hay números repetidos. Corrige las casillas marcadas.", "error");
      return;
    }

    // Se resuelve una copia para no modificar directamente el estado del jugador.
    const solvedBoard = game.current.map((row) => [...row]);
    const hasSolution = solveSudoku(solvedBoard);

    if (!hasSolution) {
      showMessage("Este Sudoku no tiene solución.", "error");
      return;
    }

    setGame({ ...game, current: solvedBoard, completed: true });
    setErrors([]);
    setMark("solved");
    showMessage("Sudoku resuelto mediante backtracking.", "success");
  }

  // Recupera las pistas originales y reinicia tanto el estado como el temporizador.
  function resetBoard() {
    setGame({
      ...game,
      current: game.puzzle.map((row) => [...row]),
      seconds: 0,
      completed: false,
    });
    setErrors([]);
    setMark("");
    setPaused(false);
    showMessage("Tablero reiniciado.", "info");
  }

  // Guarda cada movimiento y lanza la comprobación automática al llenar el tablero.
  function changeCell(row, column, value) {
    const newCurrent = game.current.map((currentRow) => [...currentRow]);
    newCurrent[row][column] = value;

    setGame({ ...game, current: newCurrent });

    // Si ya se habían mostrado errores, se recalculan todos para no dejar
    // marcada la otra casilla de un conflicto que acaba de corregirse.
    setErrors((previousErrors) =>
      previousErrors.length > 0 ? validator.getConflicts(newCurrent) : [],
    );

    if (validator.isBoardFull(newCurrent)) {
      checkBoard(newCurrent);
    }
  }

  // Cierra una partida correcta, bloquea el tablero y registra una posible mejor marca.
  function finishGame() {
    setGame((previousGame) => ({ ...previousGame, completed: true }));
    setMark("correct");

    const isRecord = storage.saveBestTime(game.level, game.seconds);

    if (isRecord) {
      showMessage("¡Sudoku completado y nuevo récord!", "success");
    } else {
      showMessage("¡Sudoku completado!", "success");
    }

    setBestTimes(storage.loadBestTimes());
  }

  // Alterna entre pausa y reanudación sin reiniciar el tiempo acumulado.
  function togglePause() {
    if (paused) {
      showMessage("Partida reanudada.", "info");
    } else {
      showMessage("Partida en pausa.", "info");
    }

    setPaused(!paused);
  }

  function showMessage(text, type) {
    setMessage({ text, type });
  }

  return (
    <main className="container">
      <Header
        difficulty={difficulty}
        onDifficultyChange={changeDifficulty}
        onNewGame={() => newGame(difficulty)}
      />

      <section
        className={paused ? "game-card is-paused" : "game-card"}
        aria-label="Partida de Sudoku"
      >
        <Topbar
          seconds={game.seconds}
          bestTime={bestTimes[game.level]}
          paused={paused}
          completed={game.completed}
          onTogglePause={togglePause}
        />

        <Board
          puzzle={game.puzzle}
          current={game.current}
          errors={errors}
          mark={mark}
          locked={game.completed}
          paused={paused}
          onCellChange={changeCell}
        />

        {/* PUNTO 3 · VALIDACIONES Y MENSAJES DE ERROR */}
        <p id="message" className={`message message--${message.type}`} role="status" aria-live="polite">
          {message.text}
        </p>

        <Actions
          paused={paused}
          onCheck={() => checkBoard(game.current)}
          onSolve={solveBoard}
          onReset={resetBoard}
        />
      </section>

      <Footer />
    </main>
  );
}

export default App;
