/* App.jsx
 * COORDINA TODA LA APLICACIÓN.
 * Mantiene el estado de la partida y responde a las acciones del usuario.
 */

import { useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Topbar from "./components/Topbar.jsx";
import Board from "./components/Board.jsx";
import Actions from "./components/Actions.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import Controls from "./components/Controls.jsx";
import Footer from "./components/Footer.jsx";
import useGameTimer from "./hooks/useGameTimer.js";
import generateSudoku from "./utils/generator.js";
import getHint from "./utils/hints.js";
import { clearPeerNotes, emptyNotes, toggleNote } from "./utils/notes.js";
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
    notes: emptyNotes(),
    hints: 0,
    mistakes: 0,
    undo: [],
    redo: [],
  };
}

const HISTORY_LIMIT = 100;

// Aplica un cambio guardando antes el estado anterior para poder deshacerlo.
function withHistory(game, changes) {
  return {
    ...game,
    ...changes,
    undo: [...game.undo.slice(-HISTORY_LIMIT + 1), { current: game.current, notes: game.notes }],
    redo: [],
  };
}

function countDigits(board) {
  const counts = Array(10).fill(0);

  board.forEach((row) => row.forEach((value) => (counts[value] += 1)));

  return counts;
}

// Hay progreso que perder si la partida sigue abierta y el jugador ha escrito algún valor o nota.
function hasProgress(game) {
  if (game.completed) return false;

  return game.current.some((row, rowIndex) =>
    row.some(
      (value, columnIndex) =>
        value !== game.puzzle[rowIndex][columnIndex] || game.notes[rowIndex][columnIndex] !== 0,
    ),
  );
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
  const [selected, setSelected] = useState(null);
  const [notesMode, setNotesMode] = useState(false);
  const [message, setMessage] = useState(() => getStartMessage(savedGame));
  const [bestTimes, setBestTimes] = useState(storage.loadBestTimes);

  // Ajuste "Avisar de errores": compara cada número escrito con la solución.
  const [checkMistakes, setCheckMistakes] = useState(() => storage.loadSettings().checkMistakes);

  useEffect(() => {
    storage.saveSettings({ checkMistakes });
  }, [checkMistakes]);

  // Acción que espera confirmación: { text, confirmLabel, run } o null.
  const [pendingAction, setPendingAction] = useState(null);

  // Casillas con error y estilo final del tablero ("", "correct" o "solved").
  const [errors, setErrors] = useState([]);
  const [mark, setMark] = useState(savedGame && savedGame.completed ? "solved" : "");

  useGameTimer(setGame, paused, game.completed);

  useEffect(() => {
    storage.saveGame(game);
  }, [game]);

  // Siempre apunta al manejador del último render para que el listener global vea el estado actual.
  const keyHandlerRef = useRef(null);

  useEffect(() => {
    keyHandlerRef.current = handleKeyDown;
  });

  useEffect(() => {
    const listener = (event) => keyHandlerRef.current(event);

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // Pausa la partida al cambiar de pestaña, minimizar o bloquear el móvil para que
  // el tiempo no siga contando. Al volver no se reanuda sola: decide el jugador.
  const autoPauseRef = useRef(null);

  useEffect(() => {
    autoPauseRef.current = autoPause;
  });

  useEffect(() => {
    const listener = () => autoPauseRef.current();

    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  }, []);

  function newGame(level) {
    setGame(createGame(level));
    setSelected(null);
    setErrors([]);
    setMark("");
    setPaused(false);
    showMessage("Nuevo tablero preparado. ¡Buena suerte!", "info");
  }

  function changeDifficulty(level) {
    setDifficulty(level);
    newGame(level);
  }

  // Ejecuta la acción directamente o, si borraría progreso, pide confirmación antes.
  function confirmIfProgress(run, text, confirmLabel) {
    if (hasProgress(game)) {
      setPendingAction({ run, text, confirmLabel });
    } else {
      run();
    }
  }

  function confirmPendingAction() {
    const { run } = pendingAction;

    setPendingAction(null);
    run();
  }

  // Comprueba repeticiones y distingue entre tablero incompleto y Sudoku terminado.
  function checkBoard(boardValues, hintsUsed = game.hints, mistakes = game.mistakes) {
    const conflicts = validator.getConflicts(boardValues);

    setErrors(conflicts);

    if (conflicts.length > 0) {
      showMessage("Revisa las casillas en rojo: hay valores repetidos.", "error");
    } else if (validator.isComplete(boardValues)) {
      finishGame(hintsUsed, mistakes);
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

    setGame({ ...game, current: solvedBoard, notes: emptyNotes(), completed: true });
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
      notes: emptyNotes(),
      hints: 0,
      mistakes: 0,
      undo: [],
      redo: [],
    });
    setErrors([]);
    setMark("");
    setPaused(false);
    showMessage("Tablero reiniciado.", "info");
  }

  // ¿Se puede editar la casilla seleccionada?
  function canEditSelected() {
    return (
      selected !== null &&
      !paused &&
      !game.completed &&
      game.puzzle[selected.row][selected.column] === 0
    );
  }

  // Coloca (o borra con 0) un valor, limpia las notas afectadas y guarda el movimiento.
  // Devuelve true si el tablero queda lleno y se ha comprobado.
  function placeValue(row, column, value, extraChanges = {}) {
    const newCurrent = game.current.map((currentRow) => [...currentRow]);
    newCurrent[row][column] = value;

    // Con "Avisar de errores" activo, un número distinto al de la solución cuenta como error.
    const isMistake = checkMistakes && value !== 0 && value !== game.solution[row][column];

    const newGame = withHistory(game, {
      current: newCurrent,
      notes: clearPeerNotes(game.notes, row, column, value),
      mistakes: game.mistakes + (isMistake ? 1 : 0),
      ...extraChanges,
    });

    setGame(newGame);

    // Si ya se habían mostrado errores, se recalculan todos para no dejar
    // marcada la otra casilla de un conflicto que acaba de corregirse.
    setErrors((previousErrors) =>
      previousErrors.length > 0 ? validator.getConflicts(newCurrent) : [],
    );

    if (validator.isBoardFull(newCurrent)) {
      checkBoard(newCurrent, newGame.hints, newGame.mistakes);
      return true;
    }

    if (isMistake) showMessage("Ese número no es correcto.", "error");

    return false;
  }

  // Número pulsado: en modo lápiz alterna la nota; en modo normal escribe el valor.
  function enterNumber(digit) {
    if (!canEditSelected()) return;

    const { row, column } = selected;

    if (notesMode) {
      if (game.current[row][column] !== 0) return;

      const newNotes = game.notes.map((notesRow) => [...notesRow]);
      newNotes[row][column] = toggleNote(newNotes[row][column], digit);
      setGame(withHistory(game, { notes: newNotes }));
      return;
    }

    if (game.current[row][column] === digit) return;

    placeValue(row, column, digit);
  }

  // Borra el valor de la casilla; si no tiene valor, borra sus notas.
  function eraseCell() {
    if (!canEditSelected()) return;

    const { row, column } = selected;

    if (game.current[row][column] !== 0) {
      placeValue(row, column, 0);
    } else if (game.notes[row][column] !== 0) {
      const newNotes = game.notes.map((notesRow) => [...notesRow]);
      newNotes[row][column] = 0;
      setGame(withHistory(game, { notes: newNotes }));
    }
  }

  function restoreSnapshot(snapshot, undo, redo) {
    setGame({ ...game, current: snapshot.current, notes: snapshot.notes, undo, redo });
    setErrors((previousErrors) =>
      previousErrors.length > 0 ? validator.getConflicts(snapshot.current) : [],
    );
  }

  function undo() {
    if (paused || game.completed || game.undo.length === 0) return;

    const snapshot = game.undo[game.undo.length - 1];
    const redoEntry = { current: game.current, notes: game.notes };

    restoreSnapshot(snapshot, game.undo.slice(0, -1), [...game.redo, redoEntry]);
  }

  function redo() {
    if (paused || game.completed || game.redo.length === 0) return;

    const snapshot = game.redo[game.redo.length - 1];
    const undoEntry = { current: game.current, notes: game.notes };

    restoreSnapshot(snapshot, [...game.undo, undoEntry], game.redo.slice(0, -1));
  }

  // Revela una casilla explicando por qué va ese número (si hay una deducción sencilla).
  function giveHint() {
    if (paused || game.completed) return;

    const hint = getHint(game.current, game.solution, selected);

    if (!hint) {
      showMessage("No quedan casillas vacías.", "info");
      return;
    }

    setSelected({ row: hint.row, column: hint.column });

    const isFull = placeValue(hint.row, hint.column, hint.value, { hints: game.hints + 1 });

    if (!isFull) showMessage(`Pista: ${hint.reason}`, "info");
  }

  function moveSelection(rowMove, columnMove) {
    setSelected((previous) => {
      if (!previous) return { row: 0, column: 0 };

      return {
        row: Math.min(8, Math.max(0, previous.row + rowMove)),
        column: Math.min(8, Math.max(0, previous.column + columnMove)),
      };
    });
  }

  // Atajos de teclado: 1-9 escribir, Supr/0 borrar, flechas mover, N lápiz, H pista, Ctrl+Z / Ctrl+Y.
  function handleKeyDown(event) {
    const tag = event.target.tagName;

    // Con el diálogo abierto, solo Escape (cancelar) tiene efecto.
    if (pendingAction) {
      if (event.key === "Escape") setPendingAction(null);
      return;
    }

    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
    if (paused) return;

    const modifier = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (modifier && key === "z") {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }

    if (modifier && key === "y") {
      event.preventDefault();
      redo();
      return;
    }

    if (modifier || event.altKey) return;

    const digitMatch = /^(?:Digit|Numpad)([0-9])$/.exec(event.code);

    if (digitMatch) {
      const digit = Number(digitMatch[1]);

      if (digit === 0) eraseCell();
      else enterNumber(digit);
    } else if (key === "backspace" || key === "delete") {
      event.preventDefault();
      eraseCell();
    } else if (key === "n") {
      setNotesMode((previous) => !previous);
    } else if (key === "h") {
      giveHint();
    } else if (key === "arrowup") {
      event.preventDefault();
      moveSelection(-1, 0);
    } else if (key === "arrowdown") {
      event.preventDefault();
      moveSelection(1, 0);
    } else if (key === "arrowleft") {
      event.preventDefault();
      moveSelection(0, -1);
    } else if (key === "arrowright") {
      event.preventDefault();
      moveSelection(0, 1);
    }
  }

  // Cierra una partida correcta, bloquea el tablero y registra una posible mejor marca.
  // Si se usaron pistas o hubo errores, el tiempo no cuenta como récord.
  function finishGame(hintsUsed, mistakes) {
    setGame((previousGame) => ({ ...previousGame, completed: true }));
    setMark("correct");

    const isRecord =
      hintsUsed === 0 && mistakes === 0 && storage.saveBestTime(game.level, game.seconds);

    if (isRecord) {
      showMessage("¡Sudoku completado y nuevo récord!", "success");
    } else {
      showMessage("¡Sudoku completado!", "success");
    }

    setBestTimes(storage.loadBestTimes());
  }

  function autoPause() {
    if (document.visibilityState !== "hidden" || paused || game.completed) return;

    setPaused(true);
    showMessage("Partida en pausa al salir de la página.", "info");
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

  // Casillas del jugador cuyo valor no coincide con la solución (solo con el aviso activo).
  const wrongCells = [];

  if (checkMistakes) {
    game.current.forEach((row, rowIndex) =>
      row.forEach((value, columnIndex) => {
        if (value !== 0 && value !== game.solution[rowIndex][columnIndex]) {
          wrongCells.push({ row: rowIndex, column: columnIndex });
        }
      }),
    );
  }

  return (
    <>
      <main className="container" inert={Boolean(pendingAction)}>
        <Header
          difficulty={difficulty}
          onDifficultyChange={(level) =>
            confirmIfProgress(
              () => changeDifficulty(level),
              "Al cambiar de nivel se empieza un tablero nuevo y se perderá el progreso actual.",
              "Cambiar de nivel",
            )
          }
          onNewGame={() =>
            confirmIfProgress(
              () => newGame(difficulty),
              "Se perderá el progreso de la partida actual.",
              "Nuevo tablero",
            )
          }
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
            notes={game.notes}
            errors={[...errors, ...wrongCells]}
            mark={mark}
            paused={paused}
            selected={selected}
            onSelect={setSelected}
          />

          <Controls
            disabled={paused || game.completed}
            notesMode={notesMode}
            canUndo={game.undo.length > 0}
            canRedo={game.redo.length > 0}
            hints={game.hints}
            checkMistakes={checkMistakes}
            mistakes={game.mistakes}
            counts={countDigits(game.current)}
            onNumber={enterNumber}
            onErase={eraseCell}
            onUndo={undo}
            onRedo={redo}
            onToggleNotes={() => setNotesMode(!notesMode)}
            onHint={giveHint}
            onToggleCheckMistakes={() => setCheckMistakes(!checkMistakes)}
          />

          {/* PUNTO 3 · VALIDACIONES Y MENSAJES DE ERROR */}
          <p id="message" className={`message message--${message.type}`} role="status" aria-live="polite">
            {message.text}
          </p>

          <Actions
            paused={paused}
            onCheck={() => checkBoard(game.current)}
            onSolve={() =>
              confirmIfProgress(
                solveBoard,
                "El tablero se completará automáticamente y la partida no contará como récord.",
                "Resolver",
              )
            }
            onReset={() =>
              confirmIfProgress(
                resetBoard,
                "Se borrarán tus números y notas y el tiempo volverá a cero.",
                "Reiniciar",
              )
            }
          />
        </section>

        <Footer />
      </main>

      {pendingAction && (
        <ConfirmDialog
          text={pendingAction.text}
          confirmLabel={pendingAction.confirmLabel}
          onConfirm={confirmPendingAction}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </>
  );
}

export default App;
