// src/components/TaskItem.jsx
// -----------------------------------------------------------------------------
// Una singola attività della lista.
//
// Mostra il testo, una casella per segnarla come completata e un pulsante per
// eliminarla. Anche questo componente non conserva dati propri: quando l'utente
// interagisce, chiama le funzioni ricevute da App (`onToggle`, `onDelete`).
//
// Riceve tramite props:
//   - task:     l'oggetto attività { id, text, done };
//   - onToggle: funzione da chiamare (con l'id) per spuntare/de-spuntare;
//   - onDelete: funzione da chiamare (con l'id) per eliminare.
// -----------------------------------------------------------------------------

function TaskItem({ task, onToggle, onDelete }) {
  return (
    // Aggiungiamo la classe "is-done" solo se l'attività è completata:
    // così possiamo mostrarla diversamente (es. testo barrato) tramite il CSS.
    <li className={`task-item ${task.done ? "is-done" : ""}`}>
      <label className="task-item__label">
        <input
          className="task-item__checkbox"
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
        />
        <span className="task-item__text">{task.text}</span>
      </label>

      <button
        className="task-item__delete"
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Elimina "${task.text}"`}
      >
        Elimina
      </button>
    </li>
  );
}

export default TaskItem;
