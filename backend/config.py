# backend/config.py
# -----------------------------------------------------------------------------
# Configurazione centrale del backend.
# Legge le variabili dal file .env e le mette a disposizione del resto dell'app.
# Nessun segreto è scritto qui dentro: tutto arriva dall'ambiente.
# -----------------------------------------------------------------------------

import os
from pathlib import Path

from dotenv import load_dotenv

# Carica SEMPRE il .env che sta ACCANTO a questo file (cioè backend/.env), a
# prescindere dalla cartella da cui lanci i comandi. Nel repo c'è anche un .env
# nella radice (quello del frontend): così non rischiamo di leggere per sbaglio
# quello sbagliato.
load_dotenv(Path(__file__).with_name(".env"))


def _normalizza_url(url: str | None) -> str | None:
    """Converte lo schema 'postgresql://' in 'postgresql+psycopg://'.

    SQLAlchemy deve sapere QUALE driver usare. Noi usiamo psycopg 3, quindi lo
    schema corretto è 'postgresql+psycopg://'. Le stringhe che Neon mostra
    iniziano con 'postgresql://': qui ci aggiungiamo il driver, così puoi
    incollarle nel .env così come sono.
    """
    if url and url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


# URL per l'app (connessione POOLED): la userà l'engine SQLAlchemy a runtime.
DATABASE_URL_POOLED = _normalizza_url(os.getenv("DATABASE_URL_POOLED"))

# URL per Alembic (connessione DIRETTA): la useranno le migrazioni.
DATABASE_URL_DIRECT = _normalizza_url(os.getenv("DATABASE_URL_DIRECT"))

# Origini autorizzate dal CORS: dalla stringa del .env a lista Python.
CORS_ORIGINS = [
    origine.strip()
    for origine in os.getenv("CORS_ORIGINS", "").split(",")
    if origine.strip()
]
