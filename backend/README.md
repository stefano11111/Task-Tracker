# Backend — Task Tracker API

API CRUD in **Flask** che salva le attività su **PostgreSQL** (Neon).
Fa parte del progetto Task Tracker: il frontend React resta su GitHub Pages e
chiama questa API.

```
React (GitHub Pages)  →  Flask (questa API)  →  Postgres (Neon)
```

Lo schema del database è gestito da **Alembic**: la tabella `tasks` non si crea a
mano, nasce dalla prima migrazione generata dal modello in `models.py`.

## Struttura

```
backend/
├── app.py                 # applicazione Flask (factory + CORS + /api/health)
├── config.py              # legge il .env e normalizza le URL di connessione
├── db.py                  # engine SQLAlchemy (pooled) e fabbrica di sessioni
├── models.py              # modello Task (stile SQLAlchemy 2.x)
├── requirements.txt       # dipendenze Python
├── alembic.ini            # configurazione Alembic (senza segreti)
├── .env.example           # modello del file dei segreti (da copiare in .env)
├── .gitignore
└── migrations/
    ├── env.py             # collega Alembic al DB (URL diretta) e ai modelli
    ├── script.py.mako     # template dei file di migrazione
    └── versions/          # qui finiscono le migrazioni (all'inizio vuota)
```

> Alembic è già "scaffoldato": **non** serve lanciare `alembic init`.

## Avvio in locale (Windows / PowerShell)

Dalla cartella `backend/`:

```powershell
# 1. Ambiente virtuale
python -m venv .venv
.\.venv\Scripts\Activate.ps1
# Se PowerShell blocca l'attivazione, una volta sola:
#   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

# 2. Dipendenze
pip install -r requirements.txt

# 3. Segreti: crea il .env e incolla le due stringhe di Neon
copy .env.example .env
#   -> apri .env e compila DATABASE_URL_DIRECT (host senza -pooler)
#                          DATABASE_URL_POOLED (host con  -pooler)

# 4. Prima migrazione: dal modello Task genera la tabella
alembic revision --autogenerate -m "crea tabella tasks"
#   -> apri il file creato in migrations/versions/ e controlla che upgrade()
#      crei 'tasks' con id (Identity), title, completed, created_at, updated_at

# 5. Applica la migrazione a Neon (crea davvero la tabella)
alembic upgrade head

# 6. Avvia il server e verifica
python app.py
#   http://127.0.0.1:5000/api/health  ->  {"status":"ok"}
```

## Note

- **CORS**: le origini autorizzate stanno in `CORS_ORIGINS` nel `.env`.
- **Due connessioni**: Alembic usa la **diretta**, l'app la **pooled**.
- **Prossimo passo**: gli endpoint CRUD (`GET/POST/PATCH/DELETE /api/tasks`).
