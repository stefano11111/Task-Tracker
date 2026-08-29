// src/components/TaskList.jsx
// -----------------------------------------------------------------------------
// La lista delle attività.
//
// Questo componente non conserva dati: riceve la lista da App e la disegna,
// creando un <TaskItem> per ogni attività. È un buon esempio di componente
// "di presentazione": prende dati e li mostra, senza logica complessa.
//
// Riceve tramite props:
//   - tasks:    l'array di attività da mostrare;
//   - onToggle: funzione da chiamare per spuntare/de-spuntare un'attività;
//   - onDelete: funzione da chiamare per eliminare un'attività.
// -----------------------------------------------------------------------------

import TaskItem from "./TaskItem.jsx";

function TaskList({ tasks, onToggle, onDelete }) {
  // Caso "lista vuota": mostriamo un messaggio-guida invece del vuoto.
  // Uno schermo vuoto è un'occasione per dire all'utente cosa fare.
  if (tasks.length === 0) {
    return (
      <p className="task-list__empty">
        Tutto pulito. Aggiungi la tua prima attività per iniziare.
      </p>
    );
  }

  return (
    <ul className="task-list">
      {/* Trasformiamo ogni attività in un componente <TaskItem>.
          La `key` (qui l'id) è obbligatoria: aiuta React a capire quale voce
          è cambiata, così aggiorna solo quella e non tutta la lista. */}
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default TaskList;
