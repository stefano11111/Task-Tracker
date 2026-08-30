// src/api.js
// -----------------------------------------------------------------------------
// Lo STRATO DI RETE: qui vivono tutte le chiamate all'API del backend.
//
// Perché un file a parte? È lo stesso principio dei "dati separati dalla
// presentazione": i componenti non devono sapere COME si parla col server
// (fetch, URL, JSON, codici HTTP). Chiedono "dammi le attività" o "creane una",
// e basta. Domani, se l'API cambia, si tocca solo questo file.
//
// Ogni funzione restituisce direttamente i DATI utili (un'attività o una lista),
// non la Response grezza di fetch. Se qualcosa va storto, lancia un errore che
// App intercetterà per mostrare un messaggio all'utente.
// -----------------------------------------------------------------------------

// Indirizzo del backend.
// In sviluppo, se la variabile manca, usiamo il Flask locale.
// In produzione metteremo VITE_API_URL nel .env di radice (vedi roadmap #4).
//
// `import.meta.env` è il modo con cui Vite espone le variabili d'ambiente al
// codice del browser. Attenzione: solo quelle che iniziano con VITE_ sono
// visibili qui (è una scelta di sicurezza di Vite).
const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

// Piccolo aiutante interno: esegue una fetch e concentra la gestione degli
// errori in un punto solo, così le quattro funzioni sotto restano pulite.
//   - path:    la parte finale dell'URL, es. "/api/tasks"
//   - options: eventuali opzioni per fetch (metodo, header, body)
async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch (networkError) {
    // Qui finiamo se il server è spento o irraggiungibile: fetch non riceve
    // NESSUNA risposta e lancia un'eccezione. Traduciamola in un messaggio
    // comprensibile.
    throw new Error("Impossibile contattare il server. È acceso il backend?");
  }

  // Il server ha risposto, ma con un codice di errore (4xx o 5xx).
  // `response.ok` è true solo per i codici 200–299.
  if (!response.ok) {
    throw new Error(`Errore dal server (codice ${response.status}).`);
  }

  // 204 No Content (è il caso della DELETE) non ha corpo: non proviamo a
  // leggere il JSON, restituiamo null.
  if (response.status === 204) {
    return null;
  }

  // Negli altri casi il backend risponde con JSON: lo trasformiamo in oggetto.
  return response.json();
}

// --- Le quattro operazioni, una per ogni endpoint del backend ----------------

// GET /api/tasks → l'elenco completo delle attività (ordinato per id).
export function getTasks() {
  return request("/api/tasks");
}

// POST /api/tasks → crea un'attività.
// Al server mandiamo SOLO il titolo; id, completed e i timestamp li genera il
// database. La funzione restituisce l'attività appena creata (con il suo id).
export function createTask(title) {
  return request("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
}

// PATCH /api/tasks/<id> → aggiornamento PARZIALE di un'attività.
// `changes` è un oggetto con i soli campi da modificare, per esempio
// { completed: true } oppure { title: "nuovo testo" }.
// Restituisce l'attività aggiornata.
export function updateTask(id, changes) {
  return request(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
}

// DELETE /api/tasks/<id> → elimina un'attività. Non restituisce nulla (204).
export function deleteTask(id) {
  return request(`/api/tasks/${id}`, {
    method: "DELETE",
  });
}
