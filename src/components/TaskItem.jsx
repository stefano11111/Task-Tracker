// src/components/TaskItem.jsx
// -----------------------------------------------------------------------------
// Una singola attività della lista.
//
// Mostra il testo, una casella per segnarla come completata e un pulsante per
// eliminarla. Non conserva dati propri: quando l'utente interagisce, chiama le
// funzioni ricevute da App (`onToggle`, `onDelete`).
//
// NOVITÀ di questo gradino: i campi dell'attività seguono ora il contratto
// dell'API, cioè `title` (il testo) e `completed` (se è fatta). Prima erano
// `text` e `done`.
//
// Riceve tramite props:
//   - task:     l'oggetto attività { id, title, completed, ... };
//   - onToggle: funzione da chiamare (con l'id) per spuntare/de-spuntare;
//   - onDelete: funzione da chiamare (con l'id) per eliminare.
// -----------------------------------------------------------------------------

function TaskItem({ task, onToggle, onDelete }) {
  return (
    // La classe CSS "is-done" resta invariata: è solo un nome di stile, non un
    // campo dei dati. Così non dobbiamo toccare index.css. La applichiamo
    // quando l'attività è completata (per il testo barrato).
    <li className={`task-item ${task.completed ? "is-done" : ""}`}>
      <label className="task-item__label">
        <input
          className="task-item__checkbox"
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="task-item__text">{task.title}</span>
      </label>

      <button
        className="task-item__delete"
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Elimina "${task.title}"`}
      >
        Elimina
      </button>
    </li>
  );
}

export default TaskItem;
