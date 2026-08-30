# Contesto di sviluppo — Task Tracker full-stack

> **A cosa serve questo file.** È il "passaggio di consegne" del progetto.
> Non è codice: è la memoria condivisa tra me e l'assistente AI. Quando si apre
> una nuova chat, si carica (o si incolla) questo file come primo messaggio, così
> l'assistente riparte con tutto il contesto senza dover rispiegare da capo.
> **Regola:** aggiornare la sezione "Storico sessioni" in fondo alla fine di ogni
> sessione di lavoro.

_Ultimo aggiornamento: agosto 2026 — fine Sessione 4._

---

## 1. Chi sono e obiettivi

- Data engineer, esperto di database e SQL. Imparo lo sviluppo web (frontend e
  backend).
- Voglio codice **open source e ben commentato in italiano**, per portfolio e
  formazione personale.
- Approccio: crescere **un gradino alla volta**, senza riscritture. Ogni passo è
  un mini-progetto autonomo.

## 2. Ambiente

- Windows, PowerShell.
- Node / npm / Git configurati e funzionanti.
- Python con ambiente virtuale (`.venv`) dentro `backend/`.
- Per le prove HTTP: `Invoke-RestMethod` di PowerShell (non serve la venv per
  quello: manda richieste via rete, non usa Python).

## 3. Stato attuale

**🎉 Full-stack ONLINE.** Il giro completo `React (GitHub Pages) → Flask (Render)
→ Postgres (Neon)` funziona in produzione, con deploy automatico su entrambi i
fronti.

**Frontend (v1 — LIVE e collegato al backend):**
- Task/habit tracker in **React + Vite**: aggiungere, spuntare, eliminare, con
  barra di avanzamento.
- Legge/scrive tramite l'API: `GET` all'avvio, `POST`/`PATCH`/`DELETE` sulle
  azioni. Nomi allineati al contratto (`title`/`completed`), id dal DB. Stati di
  caricamento ed errore. Chiamate HTTP isolate in `src/api.js`.
- Online su **GitHub Pages** (repo `Task-Tracker`, utente `stefano11111`):
  https://stefano11111.github.io/Task-Tracker/ . L'URL del backend arriva da
  `VITE_API_URL`, iniettata nel build di GitHub Actions da una **Repository
  variable** (non più solo dal `.env` locale). `initialTasks.js` rimosso.

**Backend (LIVE su Render):**
- Flask + gunicorn, online su **https://task-tracker-si2k.onrender.com**
  (regione Frankfurt, piano Free). Deploy automatico da GitHub a ogni push, con
  **Root Directory = `backend`**.
- Tabella `tasks` su Neon dalla prima migrazione Alembic (rev `387a48990155`,
  `alembic current` = head).
- ⚠️ **Free tier:** il servizio si addormenta dopo ~15 min di inattività → il
  primo caricamento "a freddo" richiede 30–60 s (gestito dallo stato di
  caricamento del frontend, non è un errore).

## 4. Struttura del repo (monorepo)

Frontend nella radice, backend in una sottocartella. Un unico repo.

```
task-tracker/
├── .github/workflows/     # deploy del frontend su Pages (ora inietta VITE_API_URL)
├── public/
├── src/                   # frontend React (i .jsx + api.js + index.css)
├── backend/               # API Flask — LIVE su Render (Sessioni 1-4)
├── docs/                  # questo file di contesto
├── avvia.bat              # avvio rapido locale (backend + frontend + browser)
├── .env                   # frontend: VITE_API_URL locale (fuori da git)
├── .env.example           # modello del .env di radice (senza valori veri)
├── index.html
├── package.json
├── vite.config.js
└── ...
```

- Il workflow di Pages costruisce **solo** il frontend (ignora `backend/`) e
  durante la build **inietta `VITE_API_URL`** letta da una Repository variable.
- **Due file `.env` distinti**: `backend/.env` (segreti di Neon) e `.env` in
  radice (per il frontend, `VITE_API_URL` per lo sviluppo locale). Entrambi fuori
  da git.

## 5. Decisioni architetturali (confermate)

- **Database:** PostgreSQL su **Neon** (free tier), regione **EU Frankfurt**.
  Due connection string in `backend/.env` (mai committate): una **diretta** per
  Alembic, una **pooled** per l'app a runtime. Password già rigenerata dopo
  un'esposizione accidentale.
- **Backend:** **Flask**, pattern *application factory* (`create_app`).
- **Accesso al DB:** **SQLAlchemy 2.x, stile ORM** (`Mapped`/`mapped_column`,
  `select()` + `session.scalars()`).
- **Migrazioni:** **Alembic è l'unica fonte di verità** dello schema. Tabelle
  create dalle migrazioni, mai a mano. Niente schema drift.
- **Contratto API:** il JSON parla la lingua del database, **`title` /
  `completed`** (deciso in Sessione 2; allineato lato React in Sessione 3:
  `text`→`title`, `done`→`completed`).
- **Frontend:** React su GitHub Pages. Host diversi → **CORS** gestito. In
  produzione `CORS_ORIGINS = https://stefano11111.github.io` (impostato su
  Render, solo l'origine, senza percorso).

**Architettura finale (REALIZZATA — Sessione 4):**
`React (GitHub Pages) → Flask (Render, Frankfurt) → Postgres (Neon)`

## 6. Schema `tasks` (in `models.py`, creato su Neon)

| Colonna      | Tipo         | Vincoli                                   |
|--------------|--------------|-------------------------------------------|
| `id`         | BIGINT       | GENERATED ALWAYS AS IDENTITY, PRIMARY KEY |
| `title`      | TEXT         | NOT NULL                                  |
| `completed`  | BOOLEAN      | NOT NULL, DEFAULT FALSE                   |
| `created_at` | TIMESTAMPTZ  | NOT NULL, DEFAULT now()                   |
| `updated_at` | TIMESTAMPTZ  | NOT NULL, DEFAULT now(), agg. lato app    |

## 7. Contratto frontend ↔ API (allineato in Sessione 3)

I componenti React usano ora gli stessi nomi dell'API, **`title` / `completed`**,
e l'`id` arriva dal server (niente più `Date.now()`):

```js
{ id: <dal DB>, title: "...", completed: false }
```

Le chiamate HTTP stanno in `src/api.js` (`getTasks`/`createTask`/`updateTask`/
`deleteTask`), che legge l'URL del backend da `VITE_API_URL` con fallback locale
`http://127.0.0.1:5000`.

## 8. Il backend (file e cosa fanno)

```
backend/
├── app.py                 # app factory + CORS + /api/health + blueprint; espone anche `app = create_app()`
├── config.py              # legge backend/.env (esplicito) E l'ambiente; normalizza le URL
├── db.py                  # engine SQLAlchemy (pooled) + fabbrica di sessioni
├── models.py              # modello Task + metodo to_dict() (serializzazione JSON)
├── routes_tasks.py        # Blueprint con i 4 endpoint CRUD
├── requirements.txt       # Flask, Flask-Cors, SQLAlchemy, alembic, psycopg[binary], python-dotenv, gunicorn
├── alembic.ini            # config Alembic (senza segreti)
├── .env.example
├── .gitignore
└── migrations/
    ├── env.py             # collega Alembic al DB (URL diretta) e a Base.metadata
    ├── script.py.mako
    └── versions/
        └── 20260829_1853_387a48990155_crea_tabella_tasks.py   # 1a migrazione (applicata)
```

**Endpoint CRUD (in `routes_tasks.py`, prefisso `/api`):**
- `GET    /api/tasks`         → elenco (ordinato per id)
- `POST   /api/tasks`         → crea; body `{"title": "..."}`; risponde 201
- `PATCH  /api/tasks/<id>`    → update parziale; body `{"title"?, "completed"?}`; 404 se non esiste
- `DELETE /api/tasks/<id>`    → elimina; risponde 204; 404 se non esiste

## 9. Dettagli tecnici e accorgimenti (le trappole già risolte)

- **Driver:** psycopg 3, schema `postgresql+psycopg://` (lo aggiunge `config.py`;
  nel `.env`/nelle variabili incolli le stringhe di Neon con `postgresql://` così
  come sono).
- **`id` IDENTITY:** nel modello `Identity(always=True)`, altrimenti SQLAlchemy
  genererebbe `BIGSERIAL` invece di `GENERATED ALWAYS AS IDENTITY`.
- **Timestamp:** `DateTime(timezone=True)` → `TIMESTAMPTZ`;
  `server_default=func.now()` → `DEFAULT now()`.
- **`updated_at` lato app:** `onupdate=func.now()` → l'ORM lo aggiorna al commit
  di un UPDATE, non è un trigger (non compare nel DDL).
- **Pool di Neon:** engine con `connect_args={"prepare_threshold": None}` (il
  pooler è PgBouncer transaction mode) e `pool_pre_ping=True` (autosuspend).
- **Alembic usa la connessione DIRETTA**, l'app la **POOLED**.
- **`config.py` legge dall'ambiente:** dopo `load_dotenv(backend/.env)` usa
  `os.getenv`. In locale i valori vengono dal file; su Render (dove il file non
  esiste) vengono dalle **variabili del cruscotto**. Stesso codice, due ambienti.
- **Deploy Render:** `app.py` espone già `app = create_app()` → start command
  `gunicorn app:app --bind 0.0.0.0:$PORT`, Root Directory `backend`. Online serve
  solo `DATABASE_URL_POOLED` (+ `CORS_ORIGINS`); `DATABASE_URL_DIRECT` NON serve
  su Render (la usa solo Alembic, in locale).
- **Trappola risolta (Sessione 4):** `sqlalchemy.exc.ArgumentError: Could not
  parse SQLAlchemy URL` = valore di `DATABASE_URL_POOLED` malformato (virgolette,
  prefisso `psql`, oppure vuoto). Incollare la URI **pura**: dal primo `p` di
  `postgresql` all'ultimo carattere, niente virgolette né spazi.
- **Sessioni:** ogni rotta usa `with Session() as session:` (aperta/chiusa a
  ogni richiesta). Dopo `commit()` si fa `session.refresh(task)` per rileggere i
  valori generati dal DB. La logica del DB per ora sta nelle rotte; se cresce, si
  estrarrà in un modulo a parte.
- **Codici HTTP:** 201 (created), 204 (no content), 400 (body non valido),
  404 (id inesistente).
- **`to_dict()`** serializza title/completed e i timestamp in ISO 8601.

## 10. Come far girare e provare

### Avvio rapido in locale (Sessione 3)
Doppio clic su **`avvia.bat`** nella radice: apre due finestre (backend con venv
+ Flask, frontend con Vite) e il browser. Per fermare tutto, chiudere le due
finestre. Prerequisiti una-tantum: file al loro posto, `.venv` con dipendenze,
`http://localhost:5173` tra le origini di `CORS_ORIGINS` locali.

### Backend a mano (se serve)
Con la `.venv` attiva, da `backend/`:
```
python app.py            # avvia il server locale (usa la stringa POOLED)
```
Prove (seconda finestra PowerShell, la venv NON serve):
```
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/api/tasks -ContentType "application/json" -Body '{"title": "..."}'
Invoke-RestMethod -Uri http://127.0.0.1:5000/api/tasks
Invoke-RestMethod -Method Patch -Uri http://127.0.0.1:5000/api/tasks/<id> -ContentType "application/json" -Body '{"completed": true}'
Invoke-RestMethod -Method Delete -Uri http://127.0.0.1:5000/api/tasks/<id>
```
Comandi Alembic utili: `python -m alembic current` (dov'è il DB),
`python -m alembic upgrade head` (applica), `python -m alembic revision --autogenerate -m "..."` (genera).
NB: usare `python -m alembic` con la venv attiva, non il solo `alembic` (rischia
di pescare il Python globale, dove manca psycopg).

### In produzione (LIVE)
- **Backend:** https://task-tracker-si2k.onrender.com — deploy automatico a ogni
  push (Root Directory `backend`). Salute: `/api/health` (solo Flask, non tocca
  il DB) e `/api/tasks` (tocca Neon). Free tier → primo accesso a freddo 30–60 s.
- **Frontend:** https://stefano11111.github.io/Task-Tracker/ — deploy automatico
  via GitHub Actions; `VITE_API_URL` iniettata nella build da Repository variable.
- **Diagnosi lato browser (F12):** errore *CORS* → controllare `CORS_ORIGINS` su
  Render (= `https://stefano11111.github.io`); il sito chiama `127.0.0.1` → la
  variabile mancava alla build, ricreata → **Actions → Re-run jobs**.

## 11. Roadmap (prossimi passi)

1. ~~Applicare la prima migrazione~~ ✅ (Sessione 2).
2. ~~Endpoint CRUD~~ ✅ (Sessione 2).
3. ~~Collegare il frontend React all'API~~ ✅ (Sessione 3).
4. ~~Deploy del backend~~ ✅ (Sessione 4): Render (Free, Frankfurt), gunicorn,
   variabili d'ambiente, CORS di produzione, frontend live collegato.

**[PROSSIMO] Idee più avanti (dal README), in ordine consigliato:**
- **Filtri e categorie** (da fare / completate; raggruppamenti) — piccolo, tutto
  lato frontend, nessuna modifica al backend. Candidato naturale: esercita stato
  derivato e rendering condizionale.
- **Statistiche e "streak"** — subito dopo i filtri.
- **Login e utenti** — il salto più grosso (tocca DB, backend, sicurezza): per
  ultimo.

**Piccole cose aperte (housekeeping):**
- Committare, se si vuole un repo curato, i tre file utili non ancora versionati:
  `.env.example`, `avvia.bat`, `contesto.md` (con `git add` espliciti, MAI
  `git add .`, per non tirare dentro il `.env`).
- Aggiungere `.env` al `.gitignore` di radice (evita commit accidentali).
- Tenere d'occhio i termini del **free tier di Neon** (autosuspend; verificare la
  scadenza/limiti del progetto).

## 12. Storico sessioni

- **Sessione 0** (contesto iniziale): definite le decisioni architetturali;
  progetto Neon creato; frontend v0 già live. Punti aperti: ORM vs Core, nomi
  del contratto API.
- **Sessione 1:** confermato ORM 2.x. Verificato il contratto frontend in
  `App.jsx` (`text`/`done`, `id = Date.now()`). Creato lo scheletro completo del
  backend Flask (struttura, `requirements.txt`, `config.py`, `db.py`, `models.py`
  con il modello `Task`, `app.py` con health check, Alembic pre-configurato).
  Chiarito il monorepo e la separazione dei due `.env`. `.venv` + dipendenze +
  `backend/.env` a posto. Prima migrazione generata con `--autogenerate`, non
  ancora applicata.
- **Sessione 2:** applicata la prima migrazione (`alembic upgrade head`) →
  tabella `tasks` creata su Neon (rev `387a48990155`, `current` = head).
  Chiarito bene cosa confronta Alembic (schema-diff modelli vs DB reale, solo in
  autogenerate). Risolto un errore `ModuleNotFoundError: psycopg` dovuto ad
  Alembic lanciato fuori dalla venv (fix: `python -m alembic`). Decisa la
  convenzione API (**title/completed**). Costruiti e collaudati i 4 endpoint
  CRUD (`routes_tasks.py` come Blueprint, `to_dict()` nel modello, blueprint
  agganciato in `app.py`); `POST`/`GET` verificati, righe su Neon.
- **Sessione 3:** collegato il frontend all'API. Creato `src/api.js` (strato di
  rete: `getTasks`/`createTask`/`updateTask`/`deleteTask`, con gestione errori e
  204). Riscritto `App.jsx`: `GET` in `useEffect` all'avvio, azioni asincrone
  (POST/PATCH/DELETE) che aggiornano lo stato con la risposta del server, stati
  di caricamento ed errore. Allineati i nomi `text`→`title`, `done`→`completed`
  (toccati `App.jsx` e `TaskItem.jsx`; `TaskForm`/`TaskList` invariati). Tolto
  `Date.now()` e rimosso `initialTasks.js`. Aggiunto `.env.example` di radice con
  `VITE_API_URL`. Creato `avvia.bat` per avviare backend+frontend con un doppio
  clic. Risolto un errore Vite ("Failed to resolve import ./api.js") dovuto ad
  `api.js` non ancora copiato in `src/`. Giro completo verificato in locale, dati
  persistenti dopo il refresh.
- **Sessione 4:** deploy completo e collegamento live. Scelto **Render** su
  PythonAnywhere (gli account free di PythonAnywhere non possono connettersi a un
  DB esterno come Neon). Aggiunto `gunicorn` a `requirements.txt`; nessun'altra
  modifica al backend. Chiarito che il `backend/` non era ancora su git (finora
  solo il frontend): committato tutto il backend con attenzione a NON pubblicare
  `backend/.env` (verifica con `git add --dry-run`). Creato il Web Service su
  Render (Root Directory=`backend`, start `gunicorn app:app --bind 0.0.0.0:$PORT`,
  Free, Frankfurt). Risolto un `ArgumentError: Could not parse SQLAlchemy URL`
  dovuto al valore di `DATABASE_URL_POOLED` incollato male; dopo la correzione →
  **Live**, `/api/health` e `/api/tasks` ok. Collegato il frontend: aggiunto
  blocco `env` in `deploy.yml` per iniettare `VITE_API_URL` nel build, creata la
  Repository variable su GitHub, pushate le modifiche frontend (`App.jsx`,
  `api.js`, `TaskItem.jsx`, rimosso `initialTasks.js`). Sito live verificato:
  dati persistenti dopo il refresh. **Full-stack online.**
  **Prossimo:** filtri (da fare / completate), poi statistiche/streak, poi login.
