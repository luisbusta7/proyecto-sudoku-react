import { useEffect } from "react";

/**
 * Incrementa el tiempo de la partida mientras siga activa.
 * Recibe el setter de React para actualizar siempre el estado más reciente.
 */
function useGameTimer(setGame, paused, completed) {
  useEffect(() => {
    if (paused || completed) return undefined;

    const intervalId = setInterval(() => {
      setGame((previousGame) => ({
        ...previousGame,
        seconds: previousGame.seconds + 1,
      }));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [setGame, paused, completed]);
}

export default useGameTimer;
