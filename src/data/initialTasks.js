// src/data/initialTasks.js
// -----------------------------------------------------------------------------
// I DATI, separati dalla presentazione.
//
// Questa è una delle idee più importanti del progetto: teniamo i dati in un
// file a parte, non mescolati al codice che disegna l'interfaccia.
// Così, per cambiare le attività di partenza, modifichi QUESTA lista e non
// devi toccare i componenti.
//
// Ogni attività è un semplice oggetto con:
//   - id:    un identificatore unico (serve a React per distinguere le voci)
//   - text:  il testo dell'attività
//   - done:  se è stata completata (true) oppure no (false)
//
// In futuro questa stessa lista potrà arrivare da un file JSON, da un'API o da
// un database: l'interfaccia non se ne accorgerà, perché legge sempre lo stesso
// tipo di dati.
// -----------------------------------------------------------------------------

export const initialTasks = [
  { id: 1, text: "Leggere 10 pagine di un libro", done: false },
  { id: 2, text: "Fare 20 minuti di attività fisica", done: true },
  { id: 3, text: "Studiare React per 30 minuti", done: false },
];
