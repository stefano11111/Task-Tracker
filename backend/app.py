# backend/app.py
# -----------------------------------------------------------------------------
# L'applicazione Flask.
#
# Per ora contiene lo stretto necessario per avviarsi e verificare che tutto sia
# collegato: la configurazione del CORS e un endpoint "/api/health". Gli endpoint
# CRUD sulle attività arriveranno nel passo successivo.
#
# Usiamo il pattern "application factory" (una funzione create_app che costruisce
# l'app): è l'approccio consigliato con Flask, comodo per i test e per tenere la
# configurazione ordinata.
# -----------------------------------------------------------------------------

from flask import Flask, jsonify
from flask_cors import CORS

from config import CORS_ORIGINS
from routes_tasks import tasks_bp


def create_app() -> Flask:
    app = Flask(__name__)

    # CORS: il frontend gira su un altro dominio (GitHub Pages, o localhost:5173
    # in sviluppo). Per sicurezza il browser blocca le chiamate "cross-origin" a
    # meno che il backend non le autorizzi. Qui diciamo QUALI origini possono
    # usare le rotte "/api/*".
    CORS(app, resources={r"/api/*": {"origins": CORS_ORIGINS}})

    @app.get("/api/health")
    def health():
        """Rotta di cortesia: se risponde, il server è in piedi."""
        return jsonify(status="ok")

    # Aggancia le rotte CRUD delle attività (definite in routes_tasks.py).
    app.register_blueprint(tasks_bp)

    return app


# Istanza usata sia da "flask run" sia da "python app.py".
app = create_app()


if __name__ == "__main__":
    # Server di sviluppo, solo sul tuo PC. In produzione (Render) userai un
    # server WSGI come gunicorn e terrai debug=False.
    app.run(host="127.0.0.1", port=5000, debug=True)
