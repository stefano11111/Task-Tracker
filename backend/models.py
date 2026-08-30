# backend/models.py
# -----------------------------------------------------------------------------
# I MODELLI: le tabelle del database descritte come classi Python.
#
# Usiamo lo stile moderno di SQLAlchemy 2.x (Mapped / mapped_column): ogni
# attributo della classe è una colonna, con il tipo dichiarato esplicitamente.
#
# ATTENZIONE: la tabella non si crea a mano nell'editor SQL di Neon. Da questo
# modello Alembic GENERA la migrazione, e la migrazione crea la tabella. Il
# modello è la descrizione, Alembic lo strumento che la applica: un'unica fonte
# di verità per lo schema, niente "schema drift".
# -----------------------------------------------------------------------------

from datetime import datetime

from sqlalchemy import BigInteger, Boolean, DateTime, Identity, Text, func, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Classe madre di tutti i modelli. Raccoglie i metadati dello schema,
    quelli che Alembic confronta con il database reale."""


class Task(Base):
    __tablename__ = "tasks"

    # id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY
    #   È Postgres a generare l'id (a differenza del vecchio Date.now() lato
    #   React). "always=True" impedisce di forzare l'id a mano: lo decide sempre
    #   il database.
    id: Mapped[int] = mapped_column(
        BigInteger, Identity(always=True), primary_key=True
    )

    # title TEXT NOT NULL
    #   Nello schema del DB il testo dell'attività si chiama "title".
    #   (Oggi il frontend lo chiama "text": vedi la nota sul contratto API.)
    title: Mapped[str] = mapped_column(Text, nullable=False)

    # completed BOOLEAN NOT NULL DEFAULT FALSE
    completed: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )

    # created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    #   server_default=func.now() -> è Postgres a mettere l'orario alla nascita.
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    # updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    #   onupdate=func.now() -> SQLAlchemy aggiorna l'orario a ogni UPDATE.
    #   È la gestione "lato applicazione" che avevamo deciso: nessun trigger sul
    #   database, se ne occupa l'ORM (non compare nel DDL della tabella).
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    def to_dict(self) -> dict:
        """Trasforma l'attività in un dizionario pronto per diventare JSON.

        I nomi dei campi sono quelli del database (title / completed): è il
        "contratto" che l'API espone al frontend. I timestamp diventano stringhe
        ISO 8601 (es. '2026-08-29T18:53:45+00:00'), il formato standard per le
        date nel JSON.
        """
        return {
            "id": self.id,
            "title": self.title,
            "completed": self.completed,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self) -> str:
        return f"<Task id={self.id} title={self.title!r} completed={self.completed}>"
