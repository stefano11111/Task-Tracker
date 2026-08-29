// src/components/TaskForm.jsx
// -----------------------------------------------------------------------------
// Il form per aggiungere una nuova attività.
//
// Questo componente ha un piccolo stato TUTTO SUO: il testo attualmente scritto
// nella casella. È giusto tenerlo qui perché riguarda solo il form.
// Quando l'utente conferma, avvisa il "genitore" (App) chiamando `onAdd`.
//
// Riceve tramite props:
//   - onAdd: la funzione (definita in App) da chiamare col testo inserito.
// -----------------------------------------------------------------------------

import { useState } from "react";

function TaskForm({ onAdd }) {
  // Stato locale: il contenuto della casella di testo.
  const [text, setText] = useState("");

  // Viene eseguita all'invio del form.
  function handleSubmit(event) {
    // Di default, inviare un form ricarica la pagina: lo impediamo.
    event.preventDefault();

    // Togliamo gli spazi inutili ai lati e ignoriamo gli invii vuoti.
    const trimmed = text.trim();
    if (trimmed === "") return;

    onAdd(trimmed); // Avvisiamo App: "aggiungi questa attività".
    setText(""); // Svuotiamo la casella per il prossimo inserimento.
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        className="task-form__input"
        type="text"
        placeholder="Aggiungi un'attività…"
        value={text}
        // Ad ogni tasto premuto aggiorniamo lo stato con il nuovo valore.
        // Così la casella è "controllata" da React (controlled input).
        onChange={(event) => setText(event.target.value)}
        aria-label="Testo della nuova attività"
      />
      <button className="task-form__button" type="submit">
        Aggiungi
      </button>
    </form>
  );
}

export default TaskForm;
