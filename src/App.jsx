// src/App.jsx
// -----------------------------------------------------------------------------
// Il componente PRINCIPALE dell'applicazione.
//
// Qui vive lo "stato" (state): la lista delle attività. In React lo stato è il
// cuore di tutto — quando cambia, React ridisegna automaticamente le parti di
// interfaccia che dipendono da esso.
//
// App si occupa di:
//   - conservare la lista delle attività;
//   - offrire le funzioni per aggiungere, spuntare ed eliminare un'attività;
//   - passare dati e funzioni ai componenti figli (form e lista).
//
// I componenti figli (TaskForm, TaskList, TaskItem) NON conservano dati propri:
// ricevono tutto da qui tramite le "props". Questo schema — lo stato in alto,
// i figli che lo mostrano — rende l'app prevedibile e facile da ampliare.
// -----------------------------------------------------------------------------

import { useState } from "react";

import { initialTasks } from "./data/initialTasks.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

function App() {
  // `useState` crea una variabile di stato.
  //   - `tasks`     è il valore attuale (la lista di attività);
  //   - `setTasks`  è l'unica funzione con cui possiamo aggiornarlo.
  // Non modifichiamo mai `tasks` direttamente: usiamo sempre `setTasks`, così
  // React sa che deve ridisegnare l'interfaccia.
  const [tasks, setTasks] = useState(initialTasks);

  // --- Aggiungere una nuova attività -----------------------------------------
  function addTask(text) {
    // Creiamo l'oggetto della nuova attività.
    // Per l'id usiamo l'orario attuale in millisecondi: è un modo semplice per
    // ottenere un numero unico. (In un'app più grande si usano id più robusti.)
    const newTask = {
      id: Date.now(),
      text: text,
      done: false,
    };

    // Costruiamo una NUOVA lista con le vecchie attività più quella nuova.
    // Nota: creiamo un nuovo array invece di modificare quello esistente.
    // Questa "immutabilità" è una regola d'oro di React.
    setTasks([...tasks, newTask]);
  }

  // --- Spuntare / de-spuntare un'attività ------------------------------------
  function toggleTask(id) {
    // Scorriamo la lista e, per l'attività con l'id giusto, invertiamo `done`.
    // `map` restituisce un nuovo array: ancora una volta, niente modifiche
    // dirette all'originale.
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  // --- Eliminare un'attività -------------------------------------------------
  function deleteTask(id) {
    // `filter` tiene solo le attività il cui id è DIVERSO da quello da eliminare.
    setTasks(tasks.filter((task) => task.id !== id));
  }

  // --- Dati derivati ---------------------------------------------------------
  // Questi valori non sono stato a sé: li ricalcoliamo dalla lista ogni volta.
  // Regola utile: se un dato si può calcolare da un altro, non salvarlo nello
  // stato, calcolalo. Meno stato = meno errori.
  const completedCount = tasks.filter((task) => task.done).length;
  const totalCount = tasks.length;

  return (
    <main className="app">
      <header className="app__header">
        <h1 className="app__title">Le mie attività</h1>
        <p className="app__subtitle">
          {totalCount === 0
            ? "Nessuna attività: aggiungine una qui sotto."
            : `${completedCount} di ${totalCount} completate`}
        </p>

        {/* Barra di avanzamento: dà l'identità da "habit tracker".
            La larghezza è la percentuale di attività completate. */}
        {totalCount > 0 && (
          <div className="progress" aria-hidden="true">
            <div
              className="progress__fill"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        )}
      </header>

      {/* Il form riceve la funzione per aggiungere: non conosce lo stato,
          si limita a "chiamare" addTask quando l'utente invia il testo. */}
      <TaskForm onAdd={addTask} />

      {/* La lista riceve i dati e le funzioni per spuntare ed eliminare. */}
      <TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} />
    </main>
  );
}

export default App;
