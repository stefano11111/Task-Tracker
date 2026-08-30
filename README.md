# Task Tracker

**🔗 Demo live: https://stefano11111.github.io/Task-Tracker/**

Un piccolo **task / habit tracker full-stack**: aggiungi attività, spuntale
quando le completi ed eliminale. I dati vivono in un vero database, quindi
restano anche dopo aver ricaricato la pagina.

È un progetto di portfolio, pensato anche come **materiale di studio**: tutto il
codice è commentato in italiano ed è cresciuto **un gradino alla volta** — da una
semplice interfaccia React fino a un'app completa con backend e database, senza
mai riscrivere tutto da capo.

> ⚠️ La demo è ospitata su servizi gratuiti che si "addormentano" dopo qualche
> minuto di inattività: il **primo** caricamento può richiedere 30–60 secondi
> (vedrai "Caricamento…"), poi torna veloce.

## Architettura

```
React (GitHub Pages)  →  Flask (Render)  →  PostgreSQL (Neon)
```

- **Frontend:** React + Vite, ospitato su GitHub Pages.
- **Backend:** un'API REST in Flask, ospitata su Render (regione EU).
- **Database:** PostgreSQL su Neon.

Il frontend non contiene dati propri: all'avvio li chiede all'API, e ogni azione
(aggiungere, spuntare, eliminare) viaggia fino al database.

## Tecnologie

**Frontend**
- [React](https://react.dev/) — l'interfaccia a componenti
- [Vite](https://vitejs.dev/) — server di sviluppo e build

**Backend**
- [Flask](https://flask.palletsprojects.com/) — l'API REST
- [SQLAlchemy](https://www.sqlalchemy.org/) (ORM) + [Alembic](https://alembic.sqlalchemy.org/) (migrazioni dello schema)
- [PostgreSQL](https://www.postgresql.org/) su [Neon](https://neon.com/)

## Come avviarlo in locale

Per **usarlo** basta la demo live qui sopra: non serve installare nulla.

Per **lavorarci**, servono [Node.js](https://nodejs.org/) 18+ e Python 3.

### Frontend

```bash
npm install       # installa le dipendenze
npm run dev       # avvia il server di sviluppo
```

Apri l'indirizzo che compare nel terminale (di solito `http://localhost:5173`).
Il frontend chiama il backend all'indirizzo indicato in `VITE_API_URL` (vedi
`.env.example`); se manca, usa il fallback `http://127.0.0.1:5000`, cioè il
backend in locale.

Altri comandi utili:

```bash
npm run build     # build ottimizzata nella cartella dist/
npm run preview   # anteprima locale della build
```

### Backend

L'API vive in `backend/` e richiede una connessione a un database PostgreSQL
(Neon oppure un Postgres locale), configurata in `backend/.env` (vedi
`backend/.env.example`). Con una virtualenv attiva, dentro `backend/`:

```bash
pip install -r requirements.txt
python -m alembic upgrade head    # crea la tabella "tasks"
python app.py                     # avvia l'API su http://127.0.0.1:5000
```

### Tutto insieme (Windows)

Sulla radice del progetto c'è `avvia.bat`: un doppio clic avvia backend e
frontend insieme (e apre il browser).

## Struttura del progetto

Monorepo: il frontend nella radice, il backend in una sottocartella.

```
task-tracker/
├── src/                        # frontend React
│   ├── App.jsx                 # componente principale: contiene lo STATO
│   ├── api.js                  # chiamate all'API (lo "strato di rete")
│   ├── index.css               # stili (con i "design token" in alto)
│   └── components/
│       ├── TaskForm.jsx        # form per aggiungere un'attività
│       ├── TaskList.jsx        # disegna la lista
│       └── TaskItem.jsx        # una singola attività (spunta / elimina)
├── backend/                    # API Flask
│   ├── app.py                  # app factory + CORS + rotte
│   ├── models.py               # il modello Task (ORM)
│   ├── routes_tasks.py         # i 4 endpoint CRUD
│   └── migrations/             # migrazioni Alembic (schema del DB)
├── .github/workflows/          # deploy automatico del frontend su Pages
├── index.html
└── vite.config.js
```

Due idee guidano questa struttura:

1. **Dati separati dalla presentazione.** I componenti non sanno *come* si parla
   col server: tutte le chiamate HTTP stanno in `src/api.js`. Domani, se l'API
   cambia, si tocca un file solo.
2. **Lo stato in alto, i figli lo mostrano.** `App` conserva la lista e le
   funzioni per modificarla; i componenti figli ricevono tutto tramite le "props"
   e non tengono dati propri. È lo schema che rende l'app prevedibile.

## API

Il backend espone quattro rotte REST (prefisso `/api`):

| Metodo   | Rotta              | Cosa fa                                  |
|----------|--------------------|------------------------------------------|
| `GET`    | `/api/tasks`       | elenco delle attività                    |
| `POST`   | `/api/tasks`       | crea un'attività; body `{"title": "..."}`|
| `PATCH`  | `/api/tasks/<id>`  | aggiorna `title` e/o `completed`         |
| `DELETE` | `/api/tasks/<id>`  | elimina un'attività                      |

## Deploy

Entrambi i lati si aggiornano **da soli** a ogni `push` sul ramo `main`:

- il **frontend** viene ricostruito e pubblicato su GitHub Pages tramite GitHub
  Actions (l'indirizzo del backend, `VITE_API_URL`, è iniettato durante la build);
- il **backend** viene ridistribuito su Render.

## Prossimi passi (la scala di crescita)

Ogni passo è un mini-progetto autonomo, non una riscrittura. Fatti finora:
frontend → backend Flask → database Postgres → deploy full-stack online. I
prossimi:

- **Filtri e categorie** — mostrare solo "da fare" o "completate"; raggruppare.
- **Statistiche** — piccoli grafici sull'andamento (le famose "streak").
- **Login e utenti** — attività legate a un account.

## Licenza

MIT — vedi il file `LICENSE`.
