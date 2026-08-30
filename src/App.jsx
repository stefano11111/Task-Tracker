// src/App.jsx
// -----------------------------------------------------------------------------
// Il componente PRINCIPALE dell'applicazione.
//
// NOVITÀ di questo gradino: l'app non parte più da una lista scritta nel codice
// (initialTasks). All'avvio CHIEDE le attività al backend e, da quel momento,
// ogni azione (aggiungi, spunta, elimina) viaggia sul server. Il database è la
// "fonte di verità": lo stato locale è solo una copia di ciò che sta sul server,
// aggiornata con quello che il server ci risponde.
//
// App si occupa di:
//   - conservare la lista delle attività (più due stati di servizio:
//     "sto caricando?" ed "eventuale errore");
//   - offrire le funzioni per aggiungere, spuntare ed eliminare, che ora sono
//     ASINCRONE perché parlano con la rete;
//   - passare dati e funzioni ai componenti figli (form e lista).
//
// I nomi dei campi seguono ora il contratto dell'API: `title` e `completed`
// (prima erano `text` e `done`). L'id non lo inventiamo più con Date.now():
// arriva dal database.
// -----------------------------------------------------------------------------

import { useState, useEffect } from "react";

// Importiamo tutte le funzioni dello strato di rete sotto il nome `api`,
// così le chiamate si leggono bene: api.getTasks(), api.createTask(), ...
import * as api from "./api.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

function App() {
  // La lista delle attività. Parte VUOTA: la riempiremo con la risposta del
  // server appena il componente compare a schermo.
  const [tasks, setTasks] = useState([]);

  // Due stati "di servizio" per gestire la realtà della rete:
  //   - isLoading: siamo in attesa della prima risposta del server?
  //   - error:     l'ultimo errore da mostrare (o null se va tutto bene).
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Caricamento iniziale --------------------------------------------------
  // `useEffect` esegue del codice DOPO che il componente è comparso.
  // L'array vuoto `[]` in fondo significa "esegui una sola volta, all'avvio".
  useEffect(() => {
    // Piccola guardia: se il componente venisse smontato mentre la richiesta è
    // ancora in volo, evitiamo di aggiornare uno stato che non esiste più.
    // (In sviluppo React monta i componenti due volte per fare dei controlli:
    // questa guardia rende la cosa innocua.)
    let annullato = false;

    async function caricaTasks() {
      try {
        setIsLoading(true);
        setError(null);
        const dati = await api.getTasks();
        if (!annullato) setTasks(dati);
      } catch (err) {
        if (!annullato) setError(err.message);
      } finally {
        // `finally` viene eseguito sia in caso di successo sia di errore:
        // il caricamento è comunque finito.
        if (!annullato) setIsLoading(false);
      }
    }

    caricaTasks();

    // La funzione restituita è la "pulizia": React la chiama allo smontaggio.
    return () => {
      annullato = true;
    };
  }, []);

  // --- Aggiungere una nuova attività -----------------------------------------
  // Ora è `async`: chiediamo al server di crearla e usiamo l'attività che ci
  // restituisce (completa dell'id vero del database).
  async function addTask(title) {
    try {
      setError(null);
      const nuova = await api.createTask(title);
      // Usiamo la forma "funzionale" di setTasks (precedenti => ...): è più
      // sicura quando il nuovo stato dipende da quello vecchio.
      setTasks((precedenti) => [...precedenti, nuova]);
    } catch (err) {
      setError(err.message);
    }
  }

  // --- Spuntare / de-spuntare un'attività ------------------------------------
  async function toggleTask(id) {
    // Troviamo l'attività per sapere il valore ATTUALE di `completed` e
    // mandare al server quello invertito.
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    try {
      setError(null);
      const aggiornata = await api.updateTask(id, {
        completed: !task.completed,
      });
      // Sostituiamo la vecchia versione con quella tornata dal server.
      setTasks((precedenti) =>
        precedenti.map((t) => (t.id === id ? aggiornata : t))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // --- Eliminare un'attività -------------------------------------------------
  async function deleteTask(id) {
    try {
      setError(null);
      await api.deleteTask(id); // La DELETE non torna nulla: se non lancia, è ok.
      setTasks((precedenti) => precedenti.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // --- Dati derivati ---------------------------------------------------------
  // Come prima: non li salviamo nello stato, li ricalcoliamo dalla lista.
  const completedCount = tasks.filter((task) => task.completed).length;
  const totalCount = tasks.length;

  return (
    <main className="app">
      <header className="app__header">
        <h1 className="app__title">Le mie attività</h1>
        <p className="app__subtitle">
          {isLoading
            ? "Caricamento…"
            : totalCount === 0
            ? "Nessuna attività: aggiungine una qui sotto."
            : `${completedCount} di ${totalCount} completate`}
        </p>

        {/* La barra di avanzamento compare solo a caricamento finito e con
            almeno un'attività. */}
        {!isLoading && totalCount > 0 && (
          <div className="progress" aria-hidden="true">
            <div
              className="progress__fill"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        )}
      </header>

      {/* Banner di errore: compare solo se qualcosa è andato storto (server
          spento, richiesta fallita). Non blocca il resto dell'interfaccia.
          role="alert" fa sì che i lettori di schermo lo annuncino subito. */}
      {error && (
        <p className="app__error" role="alert">
          {error}
        </p>
      )}

      {/* Il form non sa nulla della rete: chiama addTask, che pensa al POST. */}
      <TaskForm onAdd={addTask} />

      {/* Durante il primo caricamento mostriamo un messaggio al posto della
          lista, per non far apparire per un istante lo stato "lista vuota". */}
      {isLoading ? (
        <p className="task-list__empty">Caricamento delle attività…</p>
      ) : (
        <TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} />
      )}
    </main>
  );
}

export default App;
