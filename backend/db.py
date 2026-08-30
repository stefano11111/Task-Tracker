# backend/db.py
# -----------------------------------------------------------------------------
# Il "ponte" con il database.
#
# Qui creiamo due cose che il resto dell'app riutilizza:
#   - `engine`  : il gestore delle connessioni (un pool) verso Postgres su Neon;
#   - `Session` : la "fabbrica" delle sessioni, cioè delle conversazioni col DB.
#
# I MODELLI (la classe Task) stanno in models.py: teniamo engine e sessioni
# separati dai modelli per evitare import circolari.
# -----------------------------------------------------------------------------

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from config import DATABASE_URL_POOLED

if not DATABASE_URL_POOLED:
    raise RuntimeError(
        "Manca DATABASE_URL_POOLED nel file .env. "
        "Copia .env.example in .env e incolla la stringa 'pooled' di Neon."
    )

# L'engine è il gestore delle connessioni: lo creiamo una volta sola.
#
# connect_args={"prepare_threshold": None}
#   Sull'endpoint POOLED, Neon usa PgBouncer in modalità "transaction". psycopg,
#   di suo, dopo qualche uso "prepara" le query sul server; ma con questo tipo di
#   pool le prepared statement possono non ritrovarsi e dare errore. Disattivarle
#   qui rende la connessione pooled stabile. (Alembic usa la DIRETTA, quindi non
#   ha questo problema.)
#
# pool_pre_ping=True
#   Neon mette in pausa il database quando resta inattivo. Il "pre-ping" verifica
#   che la connessione sia viva prima di usarla, evitando errori al primo colpo.
engine = create_engine(
    DATABASE_URL_POOLED,
    connect_args={"prepare_threshold": None},
    pool_pre_ping=True,
)

# `Session` è una fabbrica: ogni richiesta HTTP aprirà (e chiuderà) la sua.
# expire_on_commit=False -> dopo il commit gli oggetti restano leggibili, comodo
# per restituirli come JSON senza una query in più.
Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
