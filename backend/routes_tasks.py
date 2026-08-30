# backend/routes_tasks.py
# -----------------------------------------------------------------------------
# Gli endpoint CRUD delle attività, raccolti in un "Blueprint" di Flask.
#
# Un Blueprint è un gruppo di rotte che si registra nell'app in un colpo solo
# (lo agganciamo in app.py): tiene le rotte separate e il codice ordinato.
#
# Contratto dell'API — il JSON parla la lingua del database (title / completed):
#   GET    /api/tasks             -> elenco delle attività
#   POST   /api/tasks             -> crea            (body: {"title": "..."})
#   PATCH  /api/tasks/<id>        -> modifica        (body: {"title"?, "completed"?})
#   DELETE /api/tasks/<id>        -> elimina
#
# Ogni rotta apre la sua sessione con "with Session() as session:", che la
# chiude da sola alla fine (anche in caso di errore). Per ora la logica del DB
# sta dentro le rotte: se un domani crescerà, la sposteremo in un modulo a parte.
# -----------------------------------------------------------------------------

from flask import Blueprint, jsonify, request
from sqlalchemy import select

from db import Session
from models import Task

# url_prefix="/api": le rotte qui sotto partono tutte da /api.
tasks_bp = Blueprint("tasks", __name__, url_prefix="/api")


@tasks_bp.get("/tasks")
def list_tasks():
    """Elenca tutte le attività, in ordine di creazione (dalla più vecchia)."""
    with Session() as session:
        # Stile SQLAlchemy 2.x: si costruisce un select() e si eseguono gli
        # scalari (gli oggetti Task) invece del vecchio session.query().
        stmt = select(Task).order_by(Task.id)
        tasks = session.scalars(stmt).all()
        return jsonify([task.to_dict() for task in tasks])


@tasks_bp.post("/tasks")
def create_task():
    """Crea una nuova attività. Richiede un 'title' non vuoto."""
    dati = request.get_json(silent=True) or {}
    title = (dati.get("title") or "").strip()
    if not title:
        # 400 = Bad Request: la richiesta è malformata (manca il titolo).
        return jsonify(error="Il campo 'title' è obbligatorio."), 400

    with Session() as session:
        task = Task(title=title)  # id, created_at, updated_at li mette il DB
        session.add(task)
        session.commit()
        session.refresh(task)  # rilegge dal DB i valori appena generati
        # 201 = Created: risorsa creata con successo.
        return jsonify(task.to_dict()), 201


@tasks_bp.patch("/tasks/<int:task_id>")
def update_task(task_id: int):
    """Modifica un'attività esistente. Update PARZIALE: cambia solo i campi
    presenti nel body (tipicamente 'completed' per spuntarla)."""
    dati = request.get_json(silent=True) or {}

    with Session() as session:
        task = session.get(Task, task_id)  # cerca per chiave primaria
        if task is None:
            # 404 = Not Found: quell'id non esiste.
            return jsonify(error="Attività non trovata."), 404

        if "title" in dati:
            nuovo_titolo = (dati.get("title") or "").strip()
            if not nuovo_titolo:
                return jsonify(error="'title' non può essere vuoto."), 400
            task.title = nuovo_titolo

        if "completed" in dati:
            task.completed = bool(dati["completed"])

        # Al commit, SQLAlchemy emette l'UPDATE e fa scattare onupdate=now():
        # è qui che updated_at si aggiorna da solo, "lato applicazione".
        session.commit()
        session.refresh(task)
        return jsonify(task.to_dict())


@tasks_bp.delete("/tasks/<int:task_id>")
def delete_task(task_id: int):
    """Elimina un'attività."""
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return jsonify(error="Attività non trovata."), 404
        session.delete(task)
        session.commit()
        # 204 = No Content: fatto, non c'è nulla da restituire.
        return "", 204
