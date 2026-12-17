/* ConfirmDialog.jsx
 * Ventana modal que pide confirmación antes de una acción que borra el
 * progreso de la partida. La tecla Escape la gestiona App como "Cancelar".
 */

import { useEffect, useRef } from "react";

function ConfirmDialog({ text, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  // Al abrirse, el foco va a "Cancelar" (la opción segura); al cerrarse, vuelve
  // al botón que abrió el diálogo.
  useEffect(() => {
    const previousFocus = document.activeElement;

    cancelRef.current.focus();

    return () => {
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div className="dialog-backdrop">
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
      >
        <h2 id="confirm-title" className="dialog__title">
          ¿Seguro que quieres continuar?
        </h2>
        <p id="confirm-text" className="dialog__text">
          {text}
        </p>
        <div className="dialog__actions">
          <button ref={cancelRef} type="button" className="button button--ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="button button--primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
