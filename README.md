# Task Tracker

Un piccolo **task / habit tracker** in React: aggiungi attività, spuntale quando
le completi ed eliminale. È il primo progetto di un portfolio, pensato anche
come **materiale di studio**: tutto il codice è commentato in italiano.

L'obiettivo è partire semplici e crescere un gradino alla volta, senza mai
dover riscrivere tutto.

## Tecnologie

- [React](https://react.dev/) — l'interfaccia a componenti
- [Vite](https://vitejs.dev/) — server di sviluppo e build
- Nient'altro in questa prima versione: così il codice è tutto ispezionabile.

## Come avviarlo in locale

Serve [Node.js](https://nodejs.org/) (versione 18 o superiore).

```bash
# 1. Installa le dipendenze (crea la cartella node_modules)
npm install

# 2. Avvia il server di sviluppo
npm run dev
```

Poi apri l'indirizzo che compare nel terminale (di solito
`http://localhost:5173`). Le modifiche al codice si vedono subito, senza
ricaricare la pagina.

Altri comandi utili:

```bash
npm run build     # crea la versione ottimizzata nella cartella dist/
npm run preview   # mostra in locale il risultato della build
```

## Struttura del progetto

```
task-tracker/
├── index.html                  # unica pagina HTML; React "vive" qui dentro
├── vite.config.js              # configurazione di Vite
├── src/
│   ├── main.jsx                # punto di ingresso: monta <App /> nella pagina
│   ├── App.jsx                 # componente principale: contiene lo STATO
│   ├── index.css               # stili (con i "design token" in alto)
│   ├── data/
│   │   └── initialTasks.js     # i DATI, separati dalla presentazione
│   └── components/
│       ├── TaskForm.jsx        # form per aggiungere un'attività
│       ├── TaskList.jsx        # disegna la lista
│       └── TaskItem.jsx        # una singola attività (spunta / elimina)
└── .github/workflows/deploy.yml  # pubblicazione automatica su GitHub Pages
```

Due idee guidano questa struttura:

1. **Dati separati dalla presentazione.** Le attività stanno in `src/data/`,
   non dentro i componenti. Domani potranno arrivare da un file, da un'API o da
   un database senza cambiare l'interfaccia.
2. **Lo stato in alto, i figli lo mostrano.** `App` conserva la lista e le
   funzioni per modificarla; i componenti figli ricevono tutto tramite le
   "props" e non tengono dati propri. È lo schema che rende l'app prevedibile.

## Pubblicare su GitHub Pages

Il progetto include già un workflow che pubblica il sito automaticamente ad ogni
`push` sul ramo `main`.

1. Carica il progetto in un repository su GitHub.
2. Nel repository vai su **Settings → Pages**.
3. Alla voce **Build and deployment → Source**, scegli **GitHub Actions**.

Da quel momento, ogni volta che aggiorni `main`, il sito viene ricostruito e
pubblicato. Trovi il link nella scheda **Actions** o nella pagina **Settings →
Pages**.

## Prossimi passi (la scala di crescita)

Ogni passo è un mini-progetto autonomo, non una riscrittura:

- **Persistenza** — salvare le attività nel browser con `localStorage`, così
  restano dopo aver ricaricato la pagina.
- **Filtri e categorie** — mostrare solo "da fare" o "completate"; raggruppare.
- **Statistiche** — piccoli grafici sull'andamento (le famose "streak").
- **Backend e login** — salvare i dati su un vero database, con un utente.

## Licenza

MIT — vedi il file `LICENSE`.
