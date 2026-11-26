/* formatTime.js
 * Convierte segundos en el formato MM:SS y completa con ceros a la izquierda.
 */

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

export default formatTime;
