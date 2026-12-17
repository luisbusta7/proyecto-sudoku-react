/* setup.js
 * Prepara cada test: desmonta los componentes renderizados y vacía localStorage
 * para que ninguna prueba dependa de la partida guardada por otra.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});
